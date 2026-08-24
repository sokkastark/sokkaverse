import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

import {
  designPlaceholderContent,
  designReadmeContent,
  designTerminalContent,
  initialOpenFolders,
  projectData,
} from './data/content';

const PlanetPage = () => {
  const navigate = useNavigate();
  const [activeProject, setActiveProject] = useState('readme');
  const [openFolders, setOpenFolders] = useState(initialOpenFolders);

  const toggleFolder = (id) => {
    setOpenFolders((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleItemClick = (project) => {
    if (project.type === 'folder') {
      toggleFolder(project.id);
    } else {
      setActiveProject(project.id);
    }
  };

  const getProjectName = (id) => projectData.find((project) => project.id === id)?.name || 'Welcome';
  const getActiveProjectData = () => projectData.find((project) => project.id === activeProject);

  const renderProjectContent = () => {
    if (activeProject === 'readme') {
      return (
        <div className="readme-content">
          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            style={{ color: '#569cd6' }}
          >
            {designReadmeContent.title}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="code-comment"
          >
            {designReadmeContent.intro}
          </motion.p>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            {designReadmeContent.instruction}
          </motion.p>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            style={{ color: '#6a9955', marginTop: '20px' }}
          >
            {designReadmeContent.categories}
          </motion.p>
        </div>
      );
    }

    return (
      <div className="editor-content-area">
        <h2 style={{ color: '#569cd6' }}>{getProjectName(activeProject)}</h2>
        <p>{designPlaceholderContent.body}</p>
        <p className="code-comment">{designPlaceholderContent.note}</p>
      </div>
    );
  };

  const renderViewportContent = () => {
    return (
      <div className="viewport-panel">
        <div className="viewport-header">VIEWPORT</div>
        <div className="design-preview-box">
          <p>
            {designPlaceholderContent.viewportPrefix}
            {getProjectName(activeProject)}
            {designPlaceholderContent.viewportSuffix}
          </p>
        </div>
      </div>
    );
  };

  const activeData = getActiveProjectData();
  const showViewport = activeData?.hasViewport || false;

  return (
    <motion.div
      className="design-studio-container"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="vs-sidebar">
        <div className="sidebar-header">PROJECT EXPLORER</div>
        <div className="project-list">
          {projectData.map((project) => {
            if (project.parent && !openFolders[project.parent]) {
              return null;
            }

            return (
              <motion.div
                key={project.id}
                className={`project-item ${activeProject === project.id ? 'active' : ''} ${project.type === 'folder' ? 'folder' : 'file'}`}
                onClick={() => handleItemClick(project)}
                whileHover={{ backgroundColor: '#333' }}
              >
                {project.type === 'folder' && (
                  <span className={`folder-icon ${openFolders[project.id] ? 'open' : ''}`}>{'\u25BE '}</span>
                )}
                {project.name}
              </motion.div>
            );
          })}
        </div>
        <div className="sidebar-footer">
          <button className="back-to-galaxy-btn" onClick={() => navigate('/')}>
            {'\u2190 Back to Galaxy'}
          </button>
        </div>
      </div>

      <div className="vs-main">
        <div className="vs-editor">
          <div className="editor-tabs">
            <div className="editor-tab active-tab">{getProjectName(activeProject)}</div>
          </div>

          <div className={`editor-split-content ${showViewport ? 'split' : 'full'}`}>
            <div className="rationale-panel">{renderProjectContent()}</div>
            {showViewport && renderViewportContent()}
          </div>
        </div>

        <div className="vs-terminal">
          <p className="terminal-prompt">
            <span style={{ color: '#569cd6' }}>$ </span>
            {designTerminalContent.title}
          </p>
          <p className="terminal-output">
            <span style={{ color: '#6a9955' }}>{designTerminalContent.prefix}</span>
            <span style={{ color: '#ce9178' }}>{designTerminalContent.message}</span>
          </p>
        </div>
      </div>
    </motion.div>
  );
};

export default PlanetPage;
