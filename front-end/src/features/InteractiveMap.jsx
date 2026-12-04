import { useState, useEffect } from "react";
import BackButton from "./BackButton.jsx";
import NavBar from "./NavBar.jsx";
import { Minus, Plus, RotateCcw } from "lucide-react";
import "./InteractiveMap.css";
import { authFetch } from "../api.js";

function InteractiveMap({
  setPage,
  selectedRepo,
  analysis,
  highlightedResult,
  onViewComponent,
}) {
  const [zoom, setZoom] = useState(1);
  const [x, setX] = useState(0);
  const [y, setY] = useState(0);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");
  const [selectedRepository, setSelectedRepository] = useState("");
  const [nodeType, setNodeType] = useState("All");
  const [repository, setRepository] = useState(null);
  const [sampleRepositories, setSampleRepositories] = useState([]);
  const [nodes, setNodes] = useState([]);
  const [connections, setConnections] = useState([]);

  useEffect(() => {
    async function loadMap() {
      const response = await authFetch("/api/map");
      const data = await response.json();

      setRepository(data.repository);
      setSampleRepositories(data.sampleRepositories);
      setNodes(data.nodes);
      setConnections(data.connections);
      setSelectedRepository(data.repository.name);
    }

    loadMap().catch((error) => {
      if (error.name !== "AbortError") console.error(error);
    });
  }, []);

  const colors = {
    Repository: "#d7e5ff",
    Folder: "#faf4dc",
    File: "#f2def9",
    Function: "#ffeaef",
    Class: "#defbfb",
  };
  let repoNodes = nodes.filter((node) => node.repo === selectedRepository);
  let repoConnections = connections.filter(
    (connection) =>
      repoNodes.find((node) => node.id === connection.from) &&
      repoNodes.find((node) => node.id === connection.to),
  );
  if (analysis) {
    let mapRadius = 225;

    if (analysis) {
      repoNodes = [];
      let ring = 1;
      let position = 0;

      for (const node of analysis.nodes) {
        let radius = 0;
        let angle = 0;

        if (node.type !== "Repository") {
          if (position === ring * 6) {
            ring++;
            position = 0;
          }

          radius = ring * 100;
          angle = (position / (ring * 6)) * Math.PI * 2;
          position++;

          mapRadius = Math.max(mapRadius, radius + 50);
        }

        repoNodes.push({
          ...node,
          x: 175 + Math.cos(angle) * radius,
          y: 225 + Math.sin(angle) * radius,
        });
      }

      repoConnections = analysis.connections;
    }
  }

  useEffect(() => {
    if (!highlightedResult) return;

    const node = repoNodes.find((item) => item.id === highlightedResult.id);
    if (!node) return;

    const newZoom = 1.2;

    setNodeType("All");
    setSelected(node);
    setZoom(newZoom);
    setX(newZoom * (175 - node.x));
    setY(newZoom * (225 - node.y));
  }, [highlightedResult, analysis]);

  repoNodes = repoNodes.filter(
    (node) =>
      nodeType === "All" ||
      node.type === nodeType ||
      node.type === "Repository",
  );

  repoConnections = repoConnections.filter(
    (connection) =>
      repoNodes.some((node) => node.id === connection.from) &&
      repoNodes.some((node) => node.id === connection.to),
  );

  function handleRepositoryChange(e) {
    setSelectedRepository(e.target.value);
    setSelected(null);
    setSearch("");
  }

  function selectNode(node) {
    setSelected(node);
    setX(zoom * (175 - node.x));
    setY(zoom * (225 - node.y));
  }

  let details = null;

  if (selected) {
    details = (
      <div className="details">
        <h3>{selected.name}</h3>
        <p>Type: {selected.type}</p>
        <p>File: {selected.path}</p>
        <p>Used by: {(selected.usedBy || []).join(", ") || "None"}</p>
        {selected.startLine && <p>Line: {selected.startLine}</p>}
        {selected.code && <pre>{selected.code}</pre>}
        <button className="primary" onClick={() => onViewComponent(selected)}>
          View component details
        </button>
      </div>
    );
  }

  if (selectedRepo && !analysis) {
    return (
      <div className="phone">
        <header className="add-header">
          <BackButton setPage={setPage} to="repository-details" />
          <h1>Code Map</h1>
        </header>
        <p>Analyze this repository first.</p>
        <NavBar setPage={setPage} />
      </div>
    );
  }

  if (!repository) {
    return <p>Loading map...</p>;
  }

  return (
    <div className="phone">
      <header className="add-header">
        <BackButton
          setPage={setPage}
          to={selectedRepo ? "repository-details" : "home"}
        />
        <h1>{analysis ? analysis.repository.name : selectedRepository}</h1>
      </header>
      {!analysis && (
        <select value={selectedRepository} onChange={handleRepositoryChange}>
          <option value={repository.name}>{repository.name}</option>
          {sampleRepositories.map((repo) => (
            <option key={repo.id} value={repo.name}>
              {repo.name}
            </option>
          ))}
        </select>
      )}
      <input
        placeholder="Search in codebase..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <select
        label="Filter"
        value={nodeType}
        onChange={(e) => {
          setNodeType(e.target.value);
          setSelected(null);
        }}
      >
        <option value="All">All</option>
        <option value="Folder">Folders</option>
        <option value="File">Files</option>
        <option value="Function">Functions</option>
        <option value="Class">Classes</option>
      </select>

      <div className="legend">
        <p className="import">– Imports</p>
        {analysis ? (
          <p className="dependency">– Contains</p>
        ) : (
          <div>
            <p className="call">– Calls</p>
            <p className="dependency">– Dependencies</p>
          </div>
        )}
      </div>

      <div className="map">
        <svg
          width="350"
          height="450"
          onMouseMove={(e) => {
            if (e.buttons === 1) {
              setX((x) => x + e.movementX);
              setY((y) => y + e.movementY);
            }
          }}
        >
          <g
            transform={`translate(${x} ${y}) translate(175 225) scale(${zoom}) translate(-175 -225)`}
          >
            {repoConnections.map((connection, i) => {
              const from = repoNodes.find(
                (node) => node.id === connection.from,
              );
              const to = repoNodes.find((node) => node.id === connection.to);

              let color = "#d6a66a";
              if (connection.type === "import") color = "#aab1c2";
              if (connection.type === "call") color = "#7188d6";

              return (
                <line
                  key={i}
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                  stroke={color}
                  strokeWidth="1.5"
                />
              );
            })}

            {repoNodes.map((node) => (
              <g key={node.id} onClick={() => selectNode(node)}>
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={
                    search &&
                    node.name.toLowerCase().includes(search.toLowerCase())
                      ? 40
                      : 30
                  }
                  fill={
                    search &&
                    node.name.toLowerCase().includes(search.toLowerCase())
                      ? "#d8d6d6"
                      : colors[node.type]
                  }
                  stroke={
                    search &&
                    node.name.toLowerCase().includes(search.toLowerCase())
                      ? "#828282"
                      : "#cbd1df"
                  }
                  strokeWidth={node.id === selected?.id ? "4" : "1.5"}
                />

                <text
                  x={node.x}
                  y={node.y}
                  textAnchor="middle"
                  fontSize="8 "
                  fill="#343947"
                  fontWeight="500"
                >
                  {node.name.length > 9
                    ? node.name.slice(0, 8) + "…"
                    : node.name}
                </text>
              </g>
            ))}
          </g>
        </svg>
        <div className="controls">
          <button onClick={() => setZoom(zoom + 0.2)}>
            <Plus size={18} />
          </button>
          <button onClick={() => setZoom(Math.max(0.2, zoom - 0.2))}>
            <Minus size={18} />
          </button>
          <button onClick={() => setZoom(1)}>
            <RotateCcw size={18} />
          </button>
        </div>
      </div>

      {details}
      <NavBar setPage={setPage} />
    </div>
  );
}

export default InteractiveMap;
