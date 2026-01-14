import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Node, Edge, DragState, AnalysisResult, Viewport, CreativeResult, ConnectionDragState, Position } from './types';
import AnalysisNode from './components/AnalysisNode';
import ElementNode from './components/ElementNode';
import PromptSynthesisNode from './components/PromptSynthesisNode';
import StylesNode from './components/StylesNode';
import LyricsNode from './components/LyricsNode';
import ConnectionLine from './components/ConnectionLine';
import Minimap from './components/Minimap';
import { OPTION_MAP } from './constants';
import { analyzeSong, generateCreativeContent, refineLyrics, reformatStylePrompt } from './services/geminiService';

const App: React.FC = () => {
  // --- Global State ---
  // API Key Priority: LocalStorage > Environment Variable > Empty
  const [apiKey, setApiKey] = useState<string>(() => {
    return localStorage.getItem('GEMINI_API_KEY') || process.env.API_KEY || '';
  });
  const [showSettings, setShowSettings] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [nodes, setNodes] = useState<Node[]>([
    {
      id: 'root',
      type: 'ANALYSIS',
      position: { x: 100, y: 300 },
      data: { label: 'Song Analysis' },
      selected: false,
      locked: false,
    },
  ]);
  const [edges, setEdges] = useState<Edge[]>([]);

  // Navigation State
  const [viewport, setViewport] = useState<Viewport>({ x: 0, y: 0, zoom: 1 });
  const [isPanning, setIsPanning] = useState(false);
  const [windowDimensions, setWindowDimensions] = useState({ width: window.innerWidth, height: window.innerHeight });

  // Dragging State (for Nodes)
  const [dragState, setDragState] = useState<DragState>({
    isDragging: false,
    initialPositions: {},
    startMousePosition: { x: 0, y: 0 },
  });

  // Dragging State (for Connections)
  const [connectionDrag, setConnectionDrag] = useState<ConnectionDragState>({
    isDragging: false,
    sourceNodeId: null,
    startPoint: { x: 0, y: 0 },
    currentPoint: { x: 0, y: 0 },
  });

  // Clipboard State (Array of nodes)
  const [clipboardNodes, setClipboardNodes] = useState<Node[]>([]);

  const containerRef = useRef<HTMLDivElement>(null);

  // Resize listener for Minimap
  useEffect(() => {
    const handleResize = () => setWindowDimensions({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // --- Keyboard Shortcuts ---
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if input is focused (unless it's a command like Copy/Paste)
      const isInputFocused = ['INPUT', 'TEXTAREA', 'SELECT'].includes((document.activeElement as HTMLElement).tagName);
      const isCommand = e.ctrlKey || e.metaKey;

      // Delete Node (Backspace or Delete)
      if ((e.key === 'Delete' || e.key === 'Backspace') && !isInputFocused) {
        handleDeleteSelected();
      }

      if (isCommand) {
        switch (e.key.toLowerCase()) {
          case 'c': // Copy
            if (!isInputFocused) {
              e.preventDefault();
              handleCopy();
            }
            break;
          case 'v': // Paste
            if (!isInputFocused) {
              e.preventDefault();
              handlePaste();
            }
            break;
          case 'a': // Select All
            if (!isInputFocused) {
              e.preventDefault();
              selectAll();
            }
            break;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [nodes, clipboardNodes]); 

  // --- Helpers ---

  const handleApiKeySave = (newKey: string) => {
    setApiKey(newKey);
    localStorage.setItem('GEMINI_API_KEY', newKey);
  };

  const handleError = (error: any) => {
     let msg = "An unexpected error occurred.";
     if (error instanceof Error) {
        msg = error.message;
        // Simple check for auth errors
        if (msg.includes('403') || msg.includes('400') || msg.includes('API key')) {
           msg = "Invalid API Key or Permissions. Please check your settings.";
           setShowSettings(true);
        }
     }
     setErrorMessage(msg);
     // Auto-clear after 5 seconds
     setTimeout(() => setErrorMessage(null), 5000);
  };

  const getSelectedNodes = () => nodes.filter(n => n.selected);

  const getPortPosition = (node: Node, type: 'input' | 'output'): { x: number, y: number } => {
    // These offsets MUST match the CSS fixed positions in the components
    if (type === 'output') {
      if (node.type === 'ANALYSIS') return { x: node.position.x + 320, y: node.position.y + 85 };
      if (node.type === 'ELEMENT') return { x: node.position.x + 256, y: node.position.y + 68 };
      if (node.type === 'PROMPT_SYNTHESIS') return { x: node.position.x + 384, y: node.position.y + 100 };
    } else {
      // Input
      if (node.type === 'ELEMENT') return { x: node.position.x, y: node.position.y + 68 };
      if (node.type === 'PROMPT_SYNTHESIS') return { x: node.position.x, y: node.position.y + 100 };
      if (node.type === 'STYLES' || node.type === 'LYRICS') return { x: node.position.x, y: node.position.y + 60 };
    }
    return { x: node.position.x, y: node.position.y }; // Fallback
  };

  const updateNodeData = (nodeId: string, key: string, value: any) => {
    setNodes(prev => prev.map(n => {
      if (n.id === nodeId) {
        return { ...n, data: { ...n.data, [key]: value } };
      }
      return n;
    }));
  };

  const selectNode = (nodeId: string | null, multi: boolean = false) => {
    setNodes(prev => prev.map(n => {
      if (multi) {
        // Toggle if clicked, otherwise keep state
        if (n.id === nodeId) return { ...n, selected: !n.selected };
        return n;
      } else {
        // Exclusive selection
        return { ...n, selected: n.id === nodeId };
      }
    }));
  };

  const selectAll = () => {
    setNodes(prev => prev.map(n => ({ ...n, selected: true })));
  };

  // --- Operations ---

  const handleCopy = () => {
    const selected = getSelectedNodes();
    if (selected.length > 0) {
      setClipboardNodes(selected);
    }
  };

  const handlePaste = () => {
    if (clipboardNodes.length === 0) return;
    
    // 1. Calculate center of clipboard nodes
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    clipboardNodes.forEach(n => {
      minX = Math.min(minX, n.position.x);
      maxX = Math.max(maxX, n.position.x);
      minY = Math.min(minY, n.position.y);
      maxY = Math.max(maxY, n.position.y);
    });
    const centerX = minX + (maxX - minX) / 2;
    const centerY = minY + (maxY - minY) / 2;

    // 2. Calculate center of viewport
    const viewCenterX = (-viewport.x + (windowDimensions.width / 2)) / viewport.zoom;
    const viewCenterY = (-viewport.y + (windowDimensions.height / 2)) / viewport.zoom;

    // 3. Calculate Offset
    const offsetX = viewCenterX - centerX;
    const offsetY = viewCenterY - centerY;

    // 4. Create new nodes
    const idMap: Record<string, string> = {};
    const newNodes = clipboardNodes.map(node => {
      const newId = `${node.type.toLowerCase()}-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
      idMap[node.id] = newId;
      return {
        ...node,
        id: newId,
        position: { x: node.position.x + offsetX, y: node.position.y + offsetY },
        selected: true,
        locked: false, // Reset lock
        data: { ...node.data } // Shallow copy data (deep copy usually safer but this works for current data)
      };
    });

    // 5. Deselect current, Add new
    setNodes(prev => prev.map(n => ({...n, selected: false})).concat(newNodes));
  };

  const handleDeleteSelected = () => {
    setNodes(prev => prev.filter(n => !(n.selected && !n.locked)));
    setEdges(prev => prev.filter(e => {
        const sourceExists = nodes.find(n => n.id === e.source && (!n.selected || n.locked));
        const targetExists = nodes.find(n => n.id === e.target && (!n.selected || n.locked));
        return true; 
    }));
    setNodes(currentNodes => {
       setEdges(prevEdges => prevEdges.filter(e => 
          currentNodes.some(n => n.id === e.source) && currentNodes.some(n => n.id === e.target)
       ));
       return currentNodes;
    });
  };

  const handleToggleNodeLock = (nodeId: string) => {
    setNodes(prev => prev.map(n => n.id === nodeId ? { ...n, locked: !n.locked } : n));
  };

  // --- Connection Handling ---

  const handlePortMouseDown = (e: React.MouseEvent, nodeId: string) => {
    const node = nodes.find(n => n.id === nodeId);
    if (!node) return;

    const startPos = getPortPosition(node, 'output');
    
    setConnectionDrag({
      isDragging: true,
      sourceNodeId: nodeId,
      startPoint: startPos,
      currentPoint: startPos
    });
  };

  const handlePortMouseUp = (e: React.MouseEvent, targetNodeId: string) => {
    if (connectionDrag.isDragging && connectionDrag.sourceNodeId) {
      const sourceNode = nodes.find(n => n.id === connectionDrag.sourceNodeId);
      const targetNode = nodes.find(n => n.id === targetNodeId);

      if (sourceNode && targetNode && sourceNode.id !== targetNode.id) {
        const exists = edges.some(e => e.source === sourceNode.id && e.target === targetNode.id);
        if (!exists) {
          const newEdge: Edge = {
            id: `edge-${sourceNode.id}-${targetNode.id}-${Date.now()}`,
            source: sourceNode.id,
            target: targetNode.id
          };
          setEdges(prev => [...prev, newEdge]);
          
          if (sourceNode.type === 'ELEMENT' && targetNode.type === 'PROMPT_SYNTHESIS') {
             if (sourceNode.data.category && sourceNode.data.value) {
                const currentInputs = targetNode.data.connectedInputs || {};
                updateNodeData(targetNode.id, 'connectedInputs', {
                  ...currentInputs,
                  [sourceNode.data.category]: sourceNode.data.value
                });
             }
          }
        }
      }
    }
  };

  // --- Mouse Event Handlers ---

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button === 0) {
      // Clicking background deselects all
      selectNode(null);
    }
    if (e.button === 2) {
      e.preventDefault();
      setIsPanning(true);
      return;
    }
  };

  const handleNodeMouseDown = (e: React.MouseEvent, nodeId: string) => {
    if (e.button !== 0) return;
    e.stopPropagation();

    const node = nodes.find((n) => n.id === nodeId);
    if (!node) return;

    const isMultiSelect = e.ctrlKey || e.metaKey || e.shiftKey;

    let newNodes = [...nodes];
    
    if (isMultiSelect) {
        newNodes = newNodes.map(n => n.id === nodeId ? {...n, selected: !n.selected} : n);
        setNodes(newNodes);
    } else {
        if (!node.selected) {
            newNodes = newNodes.map(n => ({...n, selected: n.id === nodeId}));
            setNodes(newNodes);
        }
    }

    const updatedNode = newNodes.find(n => n.id === nodeId);
    if (updatedNode?.selected && !updatedNode.locked) {
        const initialPositions: Record<string, Position> = {};
        newNodes.forEach(n => {
            if (n.selected && !n.locked) {
                initialPositions[n.id] = { ...n.position };
            }
        });

        setDragState({
            isDragging: true,
            initialPositions,
            startMousePosition: { x: e.clientX, y: e.clientY },
        });
    }
  };

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      // Panning
      if (isPanning) {
        setViewport(prev => ({
          ...prev,
          x: prev.x + e.movementX,
          y: prev.y + e.movementY
        }));
        return;
      }

      // Node Dragging (Group)
      if (dragState.isDragging) {
        const dx = (e.clientX - dragState.startMousePosition.x) / viewport.zoom;
        const dy = (e.clientY - dragState.startMousePosition.y) / viewport.zoom;

        setNodes((prevNodes) =>
          prevNodes.map((n) => {
            if (dragState.initialPositions[n.id]) {
                return {
                    ...n,
                    position: {
                        x: dragState.initialPositions[n.id].x + dx,
                        y: dragState.initialPositions[n.id].y + dy
                    }
                };
            }
            return n;
          })
        );
      }

      // Connection Dragging
      if (connectionDrag.isDragging) {
        const worldX = (e.clientX - viewport.x) / viewport.zoom;
        const worldY = (e.clientY - viewport.y) / viewport.zoom;
        
        setConnectionDrag(prev => ({
          ...prev,
          currentPoint: { x: worldX, y: worldY }
        }));
      }
    },
    [isPanning, dragState, viewport, connectionDrag.isDragging]
  );

  const handleMouseUp = useCallback(() => {
    setIsPanning(false);
    setDragState({ isDragging: false, initialPositions: {}, startMousePosition: {x:0,y:0} });
    setConnectionDrag(prev => ({ ...prev, isDragging: false, sourceNodeId: null }));
  }, []);

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
  };

  const handleWheel = (e: React.WheelEvent) => {
    const zoomIntensity = 0.001;
    const newZoom = Math.min(Math.max(0.1, viewport.zoom - e.deltaY * zoomIntensity), 3);
    const worldX = (e.clientX - viewport.x) / viewport.zoom;
    const worldY = (e.clientY - viewport.y) / viewport.zoom;
    const newX = e.clientX - worldX * newZoom;
    const newY = e.clientY - worldY * newZoom;
    setViewport({ x: newX, y: newY, zoom: newZoom });
  };

  useEffect(() => {
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [handleMouseMove, handleMouseUp]);


  // --- Node Logic Handlers ---

  const handleAddSynthesisNode = () => {
    const centerX = (-viewport.x + (windowDimensions.width / 2)) / viewport.zoom;
    const centerY = (-viewport.y + (windowDimensions.height / 2)) / viewport.zoom;
    
    const newNode: Node = {
      id: `synth-${Date.now()}`,
      type: 'PROMPT_SYNTHESIS',
      position: { x: centerX, y: centerY },
      data: { 
        label: 'Synthesizer',
        targetModel: 'Suno AI',
        selectedLanguage: 'English',
        connectedInputs: {}
      },
      selected: true,
      locked: false
    };
    // Deselect others and add new
    setNodes(prev => [...prev.map(n => ({...n, selected: false})), newNode]);
  };

  const handleElementChangeWrapper = (nodeId: string, newValue: string) => {
    updateNodeData(nodeId, 'value', newValue);
    setNodes(prevNodes => {
      const updatedNodes = [...prevNodes];
      const connectedEdges = edges.filter(e => e.source === nodeId);
      
      connectedEdges.forEach(edge => {
        const targetNodeIndex = updatedNodes.findIndex(n => n.id === edge.target && n.type === 'PROMPT_SYNTHESIS');
        if (targetNodeIndex !== -1) {
          const targetNode = updatedNodes[targetNodeIndex];
          const sourceNode = updatedNodes.find(n => n.id === nodeId);
          if (sourceNode && sourceNode.data.category) {
             const newConnectedInputs = {
               ...targetNode.data.connectedInputs,
               [sourceNode.data.category]: newValue
             };
             updatedNodes[targetNodeIndex] = {
               ...targetNode,
               data: { ...targetNode.data, connectedInputs: newConnectedInputs }
             };
          }
        }
      });
      return updatedNodes;
    });
  };

  const handleAnalyze = async (keyword: string) => {
    const rootNode = nodes.find(n => n.id === 'root');
    if (!rootNode) return;
    updateNodeData('root', 'isLoading', true);
    setErrorMessage(null);

    try {
      const result: AnalysisResult = await analyzeSong(keyword, apiKey);
      updateNodeData('root', 'songMetadata', result.metadata);
      updateNodeData('root', 'isLoading', false);

      const newNodes: Node[] = [];
      const newEdges: Edge[] = [];
      const elements = Object.entries(result.elements);
      const startX = rootNode.position.x + 400; 
      const startY = rootNode.position.y - ((elements.length * 100) / 2); 

      elements.forEach(([key, value], index) => {
        const nodeId = `element-${key}-${Date.now()}`;
        newNodes.push({
          id: nodeId,
          type: 'ELEMENT',
          position: { x: startX + (Math.random() * 50), y: startY + (index * 120) },
          data: { label: key, category: key, value: value, options: OPTION_MAP[key] || [] },
          selected: false,
          locked: false
        });
        newEdges.push({ id: `edge-${rootNode.id}-${nodeId}`, source: rootNode.id, target: nodeId });
      });

      setNodes(prev => [...prev, ...newNodes]);
      setEdges(prev => [...prev, ...newEdges]);
    } catch (error) {
      console.error(error);
      handleError(error);
      updateNodeData('root', 'isLoading', false);
    }
  };

  const handleConnectLeft = (synthNodeId: string) => {
    const synthNode = nodes.find(n => n.id === synthNodeId);
    if (!synthNode) return;
    const leftNodes = nodes.filter(n => n.type === 'ELEMENT' && n.position.x < synthNode.position.x);
    if (leftNodes.length === 0) return;
    const newEdges: Edge[] = [];
    const newInputs: Record<string, string> = {};
    leftNodes.forEach(node => {
      const exists = edges.some(e => e.source === node.id && e.target === synthNodeId);
      if (!exists) {
        newEdges.push({ id: `edge-${node.id}-${synthNodeId}-${Date.now()}`, source: node.id, target: synthNodeId });
      }
      if (node.data.category && node.data.value) newInputs[node.data.category] = node.data.value;
    });
    setEdges(prev => [...prev, ...newEdges]);
    updateNodeData(synthNodeId, 'connectedInputs', { ...synthNode.data.connectedInputs, ...newInputs });
  };

  const handleGenerateCreative = async (synthNodeId: string) => {
    const node = nodes.find(n => n.id === synthNodeId);
    if (!node) return;
    updateNodeData(synthNodeId, 'isLoading', true);
    setErrorMessage(null);

    try {
      const inputs = node.data.connectedInputs || {};
      const keywords = node.data.userKeywords || '';
      const imageData = node.data.imageData;
      const language = node.data.selectedLanguage || 'English';
      const targetModel = node.data.targetModel || 'Suno AI';
      
      const analysisNode = nodes.find(n => n.type === 'ANALYSIS');
      const avoidSongTitle = analysisNode?.data.songMetadata?.title;

      const result = await generateCreativeContent(
        apiKey,
        inputs, 
        keywords, 
        imageData, 
        language, 
        targetModel, 
        avoidSongTitle
      );

      const startX = node.position.x + 400;
      const startY = node.position.y;
      const stylesNodeId = `styles-${Date.now()}`;
      const lyricsNodeId = `lyrics-${Date.now()}`;

      const stylesNode: Node = {
        id: stylesNodeId, type: 'STYLES', position: { x: startX, y: startY - 100 },
        data: { label: 'Styles Prompt', textContent: result.stylesPrompt, targetModel },
        selected: false, locked: false
      };
      const lyricsNode: Node = {
        id: lyricsNodeId, type: 'LYRICS', position: { x: startX, y: startY + 150 },
        data: { label: 'Lyrics', textContent: result.lyrics },
        selected: false, locked: false
      };

      setNodes(prev => [...prev, stylesNode, lyricsNode]);
      setEdges(prev => [...prev, 
        { id: `edge-${synthNodeId}-${stylesNodeId}`, source: synthNodeId, target: stylesNodeId },
        { id: `edge-${synthNodeId}-${lyricsNodeId}`, source: synthNodeId, target: lyricsNodeId }
      ]);
    } catch (e) { 
      console.error(e); 
      handleError(e);
    } 
    finally { updateNodeData(synthNodeId, 'isLoading', false); }
  };

  const handleRefineLyrics = async (nodeId: string) => {
    const node = nodes.find(n => n.id === nodeId);
    if (!node || !node.data.textContent || !node.data.lyricsAdjustment) return;
    updateNodeData(nodeId, 'isLoading', true);
    setErrorMessage(null);
    try {
      const newLyrics = await refineLyrics(apiKey, node.data.textContent, node.data.lyricsAdjustment);
      updateNodeData(nodeId, 'textContent', newLyrics);
      updateNodeData(nodeId, 'lyricsAdjustment', '');
    } catch (e) { 
       console.error(e); 
       handleError(e); 
    } 
    finally { updateNodeData(nodeId, 'isLoading', false); }
  };

  const handleReformatStyles = async (nodeId: string, newModel: string) => {
    const node = nodes.find(n => n.id === nodeId);
    if (!node || !node.data.textContent) return;
    const oldText = node.data.textContent;
    updateNodeData(nodeId, 'textContent', "Reformatting...");
    setErrorMessage(null);
    try {
      const newText = await reformatStylePrompt(apiKey, oldText, newModel);
      updateNodeData(nodeId, 'textContent', newText);
    } catch (e) { 
      console.error(e); 
      handleError(e);
      updateNodeData(nodeId, 'textContent', oldText); 
    }
  };

  const handleOrganize = () => {
    if (nodes.length === 0) return;
    const ANALYSIS_X = 100;
    const ELEMENTS_X = 500;
    const SYNTH_X = 900;
    const OUTPUT_X = 1350;
    const rootY = window.innerHeight / 2 - 200;
    
    const elementNodes = nodes.filter(n => n.type === 'ELEMENT').sort((a,b) => a.position.y - b.position.y);
    const synthNodes = nodes.filter(n => n.type === 'PROMPT_SYNTHESIS');
    const outputNodes = nodes.filter(n => n.type === 'STYLES' || n.type === 'LYRICS');

    const newNodes = nodes.map(n => {
      if (n.locked) return n; 

      if (n.type === 'ANALYSIS') return { ...n, position: { x: ANALYSIS_X, y: rootY } };
      if (n.type === 'ELEMENT') {
        const idx = elementNodes.findIndex(en => en.id === n.id);
        const totalH = elementNodes.length * 160;
        const startY = rootY + 150 - (totalH/2);
        return { ...n, position: { x: ELEMENTS_X, y: startY + (idx * 160) } };
      }
      if (n.type === 'PROMPT_SYNTHESIS') {
        const idx = synthNodes.findIndex(sn => sn.id === n.id);
        const totalH = synthNodes.length * 400;
        const startY = rootY + 150 - (totalH/2);
        return { ...n, position: { x: SYNTH_X, y: startY + (idx * 400) } };
      }
      if (n.type === 'STYLES' || n.type === 'LYRICS') {
         const idx = outputNodes.findIndex(on => on.id === n.id);
         const totalH = outputNodes.length * 300;
         const startY = rootY + 150 - (totalH/2);
         return { ...n, position: { x: OUTPUT_X, y: startY + (idx * 300) } };
      }
      return n;
    });
    setNodes(newNodes);
  };

  const getNodeComponent = (node: Node) => {
    const commonProps = {
      key: node.id,
      className: "absolute z-10",
      style: { transform: `translate(${node.position.x}px, ${node.position.y}px)` },
      onMouseDown: (e: React.MouseEvent) => handleNodeMouseDown(e, node.id),
    };

    switch (node.type) {
      case 'ANALYSIS':
        return (
          <div {...commonProps} style={{...commonProps.style, zIndex: 20}}> 
            <AnalysisNode 
              data={node.data} 
              selected={node.selected}
              locked={node.locked}
              onAnalyze={handleAnalyze} 
              onConnectStart={(e) => handlePortMouseDown(e, node.id)}
              onToggleLock={() => handleToggleNodeLock(node.id)}
            />
          </div>
        );
      case 'ELEMENT':
        return (
          <div {...commonProps}>
            <ElementNode 
              data={node.data} 
              selected={node.selected}
              locked={node.locked}
              onChange={(val) => handleElementChangeWrapper(node.id, val)}
              onConnectStart={(e) => handlePortMouseDown(e, node.id)}
              onConnectEnd={(e) => handlePortMouseUp(e, node.id)}
              onToggleLock={() => handleToggleNodeLock(node.id)}
            />
          </div>
        );
      case 'PROMPT_SYNTHESIS':
        return (
          <div {...commonProps} style={{...commonProps.style, zIndex: 25}}>
            <PromptSynthesisNode 
              data={node.data} 
              selected={node.selected}
              locked={node.locked}
              onConnectLeft={() => handleConnectLeft(node.id)}
              onUpdateData={(k, v) => updateNodeData(node.id, k, v)}
              onGenerate={() => handleGenerateCreative(node.id)}
              onConnectStart={(e) => handlePortMouseDown(e, node.id)}
              onConnectEnd={(e) => handlePortMouseUp(e, node.id)}
              onToggleLock={() => handleToggleNodeLock(node.id)}
            />
          </div>
        );
      case 'STYLES':
        return (
          <div {...commonProps}>
            <StylesNode 
              data={node.data} 
              selected={node.selected}
              locked={node.locked}
              onUpdateData={(k, v) => updateNodeData(node.id, k, v)} 
              onReformat={(model) => handleReformatStyles(node.id, model)}
              onConnectEnd={(e) => handlePortMouseUp(e, node.id)}
              onToggleLock={() => handleToggleNodeLock(node.id)}
            />
          </div>
        );
      case 'LYRICS':
        return (
           <div {...commonProps}>
            <LyricsNode 
              data={node.data} 
              selected={node.selected}
              locked={node.locked}
              onUpdateData={(k, v) => updateNodeData(node.id, k, v)}
              onRefine={() => handleRefineLyrics(node.id)}
              onConnectEnd={(e) => handlePortMouseUp(e, node.id)}
              onToggleLock={() => handleToggleNodeLock(node.id)}
            />
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div 
      ref={containerRef}
      onMouseDown={handleMouseDown}
      onContextMenu={handleContextMenu}
      onWheel={handleWheel}
      className="w-screen h-screen bg-slate-900 relative overflow-hidden bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-800 via-slate-900 to-black select-none"
    >
      {/* Background Grid */}
      <div className="absolute inset-0 pointer-events-none" 
        style={{ 
          opacity: 0.2,
          backgroundImage: 'linear-gradient(#334155 1px, transparent 1px), linear-gradient(90deg, #334155 1px, transparent 1px)', 
          backgroundSize: `${40 * viewport.zoom}px ${40 * viewport.zoom}px`,
          backgroundPosition: `${viewport.x}px ${viewport.y}px`
        }}>
      </div>

      {/* World */}
      <div 
        className="absolute inset-0 w-full h-full origin-top-left"
        style={{
          transform: `translate(${viewport.x}px, ${viewport.y}px) scale(${viewport.zoom})`
        }}
      >
        <svg className="absolute inset-0 overflow-visible pointer-events-none z-0">
          {/* Existing Edges */}
          {edges.map(edge => {
            const sourceNode = nodes.find(n => n.id === edge.source);
            const targetNode = nodes.find(n => n.id === edge.target);
            if (!sourceNode || !targetNode) return null;
            return <ConnectionLine key={edge.id} start={getPortPosition(sourceNode, 'output')} end={getPortPosition(targetNode, 'input')} />;
          })}

          {/* Temporary Connection Drag Line */}
          {connectionDrag.isDragging && (
             <ConnectionLine start={connectionDrag.startPoint} end={connectionDrag.currentPoint} />
          )}
        </svg>

        {nodes.map(node => getNodeComponent(node))}
      </div>

      {/* UI Overlay */}
      <div className="absolute top-6 left-8 pointer-events-none select-none z-50">
        <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">
          SonicFlow
        </h1>
        <p className="text-slate-500 text-sm tracking-widest uppercase">Node-Based Music Analysis</p>
      </div>

      {/* Error Toast */}
      {errorMessage && (
        <div className="absolute top-6 right-8 z-[100] animate-bounce-in">
           <div className="bg-red-500/90 backdrop-blur text-white px-4 py-3 rounded-lg shadow-2xl border border-red-400 flex items-center gap-3">
             <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
             <div>
               <p className="font-bold text-sm">Error</p>
               <p className="text-xs">{errorMessage}</p>
             </div>
             <button onClick={() => setErrorMessage(null)} className="ml-2 hover:bg-white/20 rounded p-1"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg></button>
           </div>
        </div>
      )}

      {/* Settings Modal */}
      {showSettings && (
        <div className="absolute inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in" onMouseDown={() => setShowSettings(false)}>
          <div className="bg-slate-800 border border-indigo-500/50 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden" onMouseDown={(e) => e.stopPropagation()}>
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-4 flex justify-between items-center">
               <h2 className="text-white font-bold text-lg">Settings</h2>
               <button onClick={() => setShowSettings(false)} className="text-white/70 hover:text-white"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg></button>
            </div>
            <div className="p-6 space-y-4">
               <div>
                 <label className="block text-slate-300 text-sm font-semibold mb-2">Gemini API Key</label>
                 <input 
                   type="password" 
                   value={apiKey}
                   onChange={(e) => handleApiKeySave(e.target.value)}
                   className="w-full bg-slate-900 border border-slate-600 rounded-lg p-3 text-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all placeholder-slate-600"
                   placeholder="AIzaSy..."
                 />
                 <p className="text-xs text-slate-500 mt-2">
                   Your key is stored locally in your browser. Get a key from <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" className="text-indigo-400 hover:underline">Google AI Studio</a>.
                 </p>
               </div>
               
               <div className="pt-2 flex justify-end">
                 <button onClick={() => setShowSettings(false)} className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg font-medium transition-colors">
                   Done
                 </button>
               </div>
            </div>
          </div>
        </div>
      )}

      {/* Toolbar */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-50 flex gap-2 bg-slate-800/90 backdrop-blur border border-slate-700 p-2 rounded-xl shadow-2xl">
         <button onClick={handleAddSynthesisNode} className="toolbar-btn bg-purple-600 hover:bg-purple-500 text-white" title="Add Synthesizer">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path></svg>
         </button>
         <div className="w-px bg-slate-700 mx-1"></div>
         <button onClick={handleCopy} className="toolbar-btn text-slate-300 hover:text-white hover:bg-slate-700" title="Copy (Cmd+C)">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"></path></svg>
         </button>
         <button onClick={handlePaste} className="toolbar-btn text-slate-300 hover:text-white hover:bg-slate-700" title="Paste (Cmd+V)">
             <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"></path></svg>
         </button>
         <button onClick={handleDeleteSelected} className="toolbar-btn text-slate-300 hover:text-red-400 hover:bg-slate-700" title="Delete (Del)">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
         </button>
          <div className="w-px bg-slate-700 mx-1"></div>
         <button onClick={handleOrganize} className="toolbar-btn text-slate-300 hover:text-indigo-400 hover:bg-slate-700" title="Auto Organize">
             <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16m-7 6h7"></path></svg>
         </button>
         <div className="w-px bg-slate-700 mx-1"></div>
         <button onClick={() => setShowSettings(true)} className={`toolbar-btn hover:bg-slate-700 ${!apiKey ? 'text-yellow-400 animate-pulse' : 'text-slate-300 hover:text-indigo-400'}`} title="Settings / API Key">
             <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
         </button>
      </div>

      <Minimap 
        nodes={nodes} 
        viewport={viewport} 
        windowDimensions={windowDimensions}
        className="absolute bottom-8 left-8 z-50"
      />
      
      <style>{`
        .toolbar-btn {
          padding: 8px;
          border-radius: 8px;
          transition: all 0.2s;
        }
        .toolbar-btn:active {
          transform: scale(0.95);
        }
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-fade-in {
          animation: fade-in 0.2s ease-out forwards;
        }
        @keyframes bounce-in {
           0% { transform: scale(0.8); opacity: 0; }
           50% { transform: scale(1.05); }
           100% { transform: scale(1); opacity: 1; }
        }
        .animate-bounce-in {
           animation: bounce-in 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
        }
      `}</style>
    </div>
  );
};

export default App;