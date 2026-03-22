import { useState, useEffect } from 'react';
import { getData, saveData } from '../utils/storage';

export const useFolders = () => {
  const [folders, setFolders] = useState([]);

  useEffect(() => {
    const data = getData();
    setFolders(data.folders || []);
  }, []);

  const saveFolders = (newFolders) => {
    const data = getData();
    data.folders = newFolders;
    saveData(data);
    setFolders(newFolders);
  };

  const createFolder = (name) => {
    const icons = ['📁', '📂', '🗂️', '📋', '📌'];
    const newFolder = {
      id: Date.now(),
      name,
      icon: icons[Math.floor(Math.random() * icons.length)]
    };
    const newFolders = [...folders, newFolder];
    saveFolders(newFolders);
    return newFolder;
  };

  const updateFolder = (folderId, updates) => {
    const newFolders = folders.map(folder =>
      folder.id === folderId ? { ...folder, ...updates } : folder
    );
    saveFolders(newFolders);
  };

  const deleteFolder = (folderId) => {
    const newFolders = folders.filter(folder => folder.id !== folderId);
    saveFolders(newFolders);
  };

  return {
    folders,
    createFolder,
    updateFolder,
    deleteFolder
  };
};