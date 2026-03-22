import { useState, useEffect } from 'react';
import { getData, saveData } from '../utils/storage';

export const useNotes = () => {
  const [notes, setNotes] = useState([]);
  const [currentNoteId, setCurrentNoteId] = useState(null);
  const [currentFolderId, setCurrentFolderId] = useState(null);
  const [currentTagId, setCurrentTagId] = useState(null);

  // 加载数据
  useEffect(() => {
    const data = getData();
    setNotes(data.notes || []);
    setCurrentNoteId(data.currentNoteId);
    setCurrentFolderId(data.currentFolderId);
    setCurrentTagId(data.currentTagId);
  }, []);

  // 保存数据
  const saveNotes = (newNotes) => {
    const data = getData();
    data.notes = newNotes;
    saveData(data);
    setNotes(newNotes);
  };

  // 创建新笔记
  const createNote = (folderId) => {
    const newNote = {
      id: Date.now(),
      title: '',
      content: '',
      folderId: folderId || currentFolderId || 1,
      tags: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const newNotes = [...notes, newNote];
    saveNotes(newNotes);
    setCurrentNoteId(newNote.id);
    saveCurrentState(newNote.id, currentFolderId, currentTagId);

    return newNote;
  };

  // 更新笔记
  const updateNote = (noteId, updates) => {
    const newNotes = notes.map(note =>
      note.id === noteId
        ? { ...note, ...updates, updatedAt: new Date().toISOString() }
        : note
    );
    saveNotes(newNotes);
  };

  // 删除笔记
  const deleteNote = (noteId) => {
    const newNotes = notes.filter(note => note.id !== noteId);
    saveNotes(newNotes);
    if (currentNoteId === noteId) {
      setCurrentNoteId(null);
      saveCurrentState(null, currentFolderId, currentTagId);
    }
  };

  // 获取当前笔记
  const getCurrentNote = () => {
    return notes.find(note => note.id === currentNoteId);
  };

  // 获取过滤后的笔记
  const getFilteredNotes = () => {
    let filtered = [...notes];

    if (currentFolderId) {
      filtered = filtered.filter(note => note.folderId === currentFolderId);
    }

    if (currentTagId) {
      filtered = filtered.filter(note => note.tags.includes(currentTagId));
    }

    return filtered.sort((a, b) =>
      new Date(b.updatedAt) - new Date(a.updatedAt)
    );
  };

  // 搜索笔记
  const searchNotes = (query) => {
    if (!query) return getFilteredNotes();

    const lowerQuery = query.toLowerCase();
    return notes.filter(note =>
      (note.title && note.title.toLowerCase().includes(lowerQuery)) ||
      (note.content && note.content.toLowerCase().includes(lowerQuery))
    );
  };

  // 保存当前状态
  const saveCurrentState = (noteId, folderId, tagId) => {
    const data = getData();
    data.currentNoteId = noteId;
    data.currentFolderId = folderId;
    data.currentTagId = tagId;
    saveData(data);
  };

  // 选择笔记
  const selectNote = (noteId) => {
    setCurrentNoteId(noteId);
    saveCurrentState(noteId, currentFolderId, currentTagId);
  };

  // 选择文件夹
  const selectFolder = (folderId) => {
    setCurrentFolderId(folderId);
    setCurrentTagId(null);
    saveCurrentState(currentNoteId, folderId, null);
  };

  // 选择标签
  const selectTag = (tagId) => {
    setCurrentTagId(tagId);
    setCurrentFolderId(null);
    saveCurrentState(currentNoteId, null, tagId);
  };

  // 导入笔记
  const importNote = (noteData) => {
    const newNote = {
      id: Date.now(),
      title: noteData.title || '未命名笔记',
      content: noteData.content || '',
      folderId: noteData.folderId || currentFolderId || 1,
      tags: noteData.tags || [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const newNotes = [...notes, newNote];
    saveNotes(newNotes);
    setCurrentNoteId(newNote.id);
    saveCurrentState(newNote.id, noteData.folderId || currentFolderId, null);

    return newNote;
  };

  return {
    notes,
    currentNoteId,
    currentFolderId,
    currentTagId,
    createNote,
    updateNote,
    deleteNote,
    importNote,
    getCurrentNote,
    getFilteredNotes,
    searchNotes,
    selectNote,
    selectFolder,
    selectTag
  };
};