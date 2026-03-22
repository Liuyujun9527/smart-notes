import { useState, useEffect } from 'react';
import { getData, saveData } from '../utils/storage';

export const useTags = () => {
  const [tags, setTags] = useState([]);

  useEffect(() => {
    const data = getData();
    setTags(data.tags || []);
  }, []);

  const saveTags = (newTags) => {
    const data = getData();
    data.tags = newTags;
    saveData(data);
    setTags(newTags);
  };

  const createTag = (name, color) => {
    const colors = ['#ef4444', '#22c55e', '#eab308', '#3b82f6', '#8b5cf6', '#ec4899'];
    const newTag = {
      id: Date.now(),
      name,
      color: color || colors[Math.floor(Math.random() * colors.length)]
    };
    const newTags = [...tags, newTag];
    saveTags(newTags);
    return newTag;
  };

  const updateTag = (tagId, updates) => {
    const newTags = tags.map(tag =>
      tag.id === tagId ? { ...tag, ...updates } : tag
    );
    saveTags(newTags);
  };

  const deleteTag = (tagId) => {
    const newTags = tags.filter(tag => tag.id !== tagId);
    saveTags(newTags);
  };

  const getTagById = (tagId) => {
    return tags.find(tag => tag.id === tagId);
  };

  return {
    tags,
    createTag,
    updateTag,
    deleteTag,
    getTagById
  };
};