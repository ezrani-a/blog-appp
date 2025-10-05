// app/create/page.js - FIXED WITH WORKING RICH TEXT EDITOR
'use client'
import { useState, useEffect, useRef } from 'react';

// Enhanced Navbar
function Navbar({ darkMode, setDarkMode }) {
  const navbarStyle = {
    backgroundColor: darkMode ? '#1a1a1a' : '#2c3e50',
    padding: '1rem 0',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    position: 'sticky',
    top: 0,
    zIndex: 1000,
    borderBottom: darkMode ? '1px solid #333' : 'none'
  };

  return (
    <nav style={navbarStyle}>
      <div className="container">
        <div style={navStyles.navContent}>
          <a href="/" style={navStyles.logo}>My Blog</a>
          <div style={navStyles.navLinks}>
            <a href="/" style={navStyles.navLink}>Home</a>
            <a href="/create" style={navStyles.navLink}>Create Post</a>
            <a href="/stats" style={navStyles.navLink}>Statistics</a>
            <button 
              onClick={() => setDarkMode(!darkMode)}
              style={navStyles.themeToggle}
            >
              {darkMode ? '☀️' : '🌙'}
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}

// Fixed Rich Text Editor Toolbar
function TextEditorToolbar({ onFormat, darkMode, onImageUpload }) {
  const fileInputRef = useRef(null);
  
  const formats = [
    { label: 'B', style: 'bold', tooltip: 'Bold' },
    { label: 'I', style: 'italic', tooltip: 'Italic' },
    { label: 'U', style: 'underline', tooltip: 'Underline' },
    { label: 'H1', style: 'heading1', tooltip: 'Heading 1' },
    { label: 'H2', style: 'heading2', tooltip: 'Heading 2' },
    { label: 'H3', style: 'heading3', tooltip: 'Heading 3' },
    { label: '📋', style: 'code', tooltip: 'Code Block' },
    { label: '🔗', style: 'link', tooltip: 'Insert Link' },
    { label: '📷', style: 'image', tooltip: 'Insert Image' },
    { label: '📊', style: 'table', tooltip: 'Insert Table' },
    { label: '—', style: 'hr', tooltip: 'Horizontal Line' },
    { label: '💾', style: 'save', tooltip: 'Save Draft' }
  ];

  const toolbarStyle = {
    display: 'flex',
    gap: '0.25rem',
    padding: '0.75rem',
    background: darkMode ? '#2d2d2d' : '#f8f9fa',
    border: '1px solid #e1e8ed',
    borderRadius: '8px 8px 0 0',
    flexWrap: 'wrap',
    borderColor: darkMode ? '#444' : '#e1e8ed',
    borderBottom: 'none'
  };

  const toolbarButtonStyle = {
    padding: '0.5rem 0.75rem',
    border: '1px solid #ddd',
    background: darkMode ? '#3d3d3d' : 'white',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '0.9rem',
    color: darkMode ? '#ffffff' : '#333333',
    borderColor: darkMode ? '#555' : '#ddd',
    transition: 'all 0.2s ease',
    minWidth: '40px'
  };

  const handleImageClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      onImageUpload(file);
    }
  };

  return (
    <>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        style={{ display: 'none' }}
      />
      <div style={toolbarStyle}>
        {formats.map(format => (
          <button
            key={format.style}
            onClick={() => {
              if (format.style === 'image') {
                handleImageClick();
              } else {
                onFormat(format.style);
              }
            }}
            style={toolbarButtonStyle}
            title={format.tooltip}
            onMouseOver={(e) => {
              e.target.style.backgroundColor = darkMode ? '#4d4d4d' : '#e9ecef';
            }}
            onMouseOut={(e) => {
              e.target.style.backgroundColor = darkMode ? '#3d3d3d' : 'white';
            }}
          >
            {format.label}
          </button>
        ))}
      </div>
    </>
  );
}

// Auto-save Indicator
function AutoSaveIndicator({ lastSaved, isSaving, darkMode }) {
  const indicatorStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    fontSize: '0.8rem',
    color: darkMode ? '#888' : '#666',
    marginBottom: '1rem'
  };

  return (
    <div style={indicatorStyle}>
      {isSaving ? (
        <>
          <div style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            backgroundColor: '#ffc107',
            animation: 'pulse 1.5s infinite'
          }}></div>
          Saving...
        </>
      ) : (
        <>
          <div style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            backgroundColor: '#28a745'
          }}></div>
          {lastSaved ? `Saved ${lastSaved}` : 'All changes saved'}
        </>
      )}
    </div>
  );
}

export default function CreateBlog() {
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    author: '',
    category: 'Technology',
    image: '',
    excerpt: '',
    tags: '',
    seoTitle: '',
    seoDescription: ''
  });
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  const [darkMode, setDarkMode] = useState(false);
  const [wordCount, setWordCount] = useState(0);
  const [readingTime, setReadingTime] = useState(0);
  const [lastSaved, setLastSaved] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [characterCount, setCharacterCount] = useState(0);
  const [sentenceCount, setSentenceCount] = useState(0);
  const [paragraphCount, setParagraphCount] = useState(0);
  const [readabilityScore, setReadabilityScore] = useState(0);

  const textareaRef = useRef(null);
  const autoSaveTimeoutRef = useRef(null);

  const categories = ['Technology', 'Lifestyle', 'Travel', 'Food', 'Personal', 'Business', 'Health', 'Finance', 'Education'];

  useEffect(() => {
    const savedTheme = localStorage.getItem('darkMode');
    if (savedTheme) setDarkMode(JSON.parse(savedTheme));

    // Check if editing
    const urlParams = new URLSearchParams(window.location.search);
    const blogId = urlParams.get('id');
    
    if (blogId) {
      const savedBlogs = JSON.parse(localStorage.getItem('blogs')) || [];
      const blogToEdit = savedBlogs.find(blog => blog.id === blogId);
      if (blogToEdit) {
        setFormData({
          title: blogToEdit.title || '',
          content: blogToEdit.content || '',
          author: blogToEdit.author || '',
          category: blogToEdit.category || 'Technology',
          image: blogToEdit.image || '',
          excerpt: blogToEdit.excerpt || '',
          tags: blogToEdit.tags || '',
          seoTitle: blogToEdit.seoTitle || '',
          seoDescription: blogToEdit.seoDescription || ''
        });
        setIsEditing(true);
        setCurrentId(blogId);
      }
    }

    // Load auto-saved draft for new posts
    if (!blogId) {
      const drafts = JSON.parse(localStorage.getItem('drafts')) || [];
      const latestDraft = drafts[drafts.length - 1];
      if (latestDraft && !latestDraft.published) {
        if (confirm('Found an auto-saved draft. Would you like to restore it?')) {
          setFormData(latestDraft);
        }
      }
    }
  }, []);

  useEffect(() => {
    // Calculate writing statistics
    const words = formData.content.trim().split(/\s+/).filter(word => word.length > 0);
    const characters = formData.content.length;
    const sentences = formData.content.split(/[.!?]+/).filter(s => s.trim().length > 0);
    const paragraphs = formData.content.split('\n').filter(p => p.trim().length > 0);
    
    setWordCount(words.length);
    setCharacterCount(characters);
    setSentenceCount(sentences.length);
    setParagraphCount(paragraphs.length);
    setReadingTime(Math.ceil(words.length / 200));
    
    // Simple readability score (Flesch Reading Ease approximation)
    const avgWordsPerSentence = words.length / Math.max(sentences.length, 1);
    const avgSyllablesPerWord = words.join('').length / Math.max(words.length, 1) * 0.4;
    const readability = Math.max(0, Math.min(100, 
      206.835 - (1.015 * avgWordsPerSentence) - (84.6 * avgSyllablesPerWord)
    ));
    setReadabilityScore(Math.round(readability));

    // Auto-save after 2 seconds of inactivity
    if (autoSaveTimeoutRef.current) {
      clearTimeout(autoSaveTimeoutRef.current);
    }

    autoSaveTimeoutRef.current = setTimeout(() => {
      autoSaveDraft();
    }, 2000);

    return () => {
      if (autoSaveTimeoutRef.current) {
        clearTimeout(autoSaveTimeoutRef.current);
      }
    };
  }, [formData]);

  const autoSaveDraft = () => {
    if (!formData.title && !formData.content) return;
    
    setIsSaving(true);
    const drafts = JSON.parse(localStorage.getItem('drafts')) || [];
    const draftIndex = drafts.findIndex(draft => draft.id === currentId);
    
    const draftData = {
      id: currentId || `draft-${Date.now()}`,
      ...formData,
      savedAt: new Date().toISOString(),
      published: false
    };

    if (draftIndex !== -1) {
      drafts[draftIndex] = draftData;
    } else {
      drafts.push(draftData);
    }

    localStorage.setItem('drafts', JSON.stringify(drafts));
    setLastSaved(new Date().toLocaleTimeString());
    setIsSaving(false);
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleImageUpload = (file) => {
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setFormData({
          ...formData,
          image: event.target.result
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const insertTextAtCursor = (text) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const before = formData.content.substring(0, start);
    const after = formData.content.substring(end);
    
    const newContent = before + text + after;
    setFormData({ ...formData, content: newContent });

    // Set cursor position after inserted text
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + text.length, start + text.length);
    }, 0);
  };

  const wrapSelection = (before, after = '') => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = formData.content.substring(start, end);
    
    const newText = before + selectedText + after;
    insertTextAtCursor(newText);
  };

  const handleFormat = (format) => {
    switch (format) {
      case 'bold':
        wrapSelection('**', '**');
        break;
      case 'italic':
        wrapSelection('*', '*');
        break;
      case 'underline':
        wrapSelection('<u>', '</u>');
        break;
      case 'heading1':
        wrapSelection('# ');
        break;
      case 'heading2':
        wrapSelection('## ');
        break;
      case 'heading3':
        wrapSelection('### ');
        break;
      case 'code':
        wrapSelection('```\n', '\n```');
        break;
      case 'link':
        const url = prompt('Enter URL:');
        if (url) {
          wrapSelection('[', `](${url})`);
        }
        break;
      case 'table':
        const table = '\n| Header 1 | Header 2 | Header 3 |\n|----------|----------|----------|\n| Cell 1   | Cell 2   | Cell 3   |\n| Cell 4   | Cell 5   | Cell 6   |\n';
        insertTextAtCursor(table);
        break;
      case 'hr':
        insertTextAtCursor('\n---\n');
        break;
      case 'save':
        saveDraft();
        break;
    }
  };

  const saveDraft = () => {
    const drafts = JSON.parse(localStorage.getItem('drafts')) || [];
    const draft = {
      id: currentId || `draft-${Date.now()}`,
      ...formData,
      savedAt: new Date().toISOString(),
      published: false
    };
    
    const existingIndex = drafts.findIndex(d => d.id === draft.id);
    if (existingIndex !== -1) {
      drafts[existingIndex] = draft;
    } else {
      drafts.push(draft);
    }
    
    localStorage.setItem('drafts', JSON.stringify(drafts));
    setLastSaved(new Date().toLocaleTimeString());
    alert('Draft saved successfully!');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const blogs = JSON.parse(localStorage.getItem('blogs')) || [];
    
    if (isEditing) {
      // Update existing blog
      const updatedBlogs = blogs.map(blog => 
        blog.id === currentId 
          ? { 
              ...blog, 
              ...formData, 
              updatedAt: new Date().toISOString(),
              wordCount,
              readingTime,
              characterCount,
              sentenceCount,
              paragraphCount,
              readabilityScore
            }
          : blog
      );
      localStorage.setItem('blogs', JSON.stringify(updatedBlogs));
      
      // Remove from drafts if it was there
      const drafts = JSON.parse(localStorage.getItem('drafts')) || [];
      const updatedDrafts = drafts.filter(draft => draft.id !== currentId);
      localStorage.setItem('drafts', JSON.stringify(updatedDrafts));
    } else {
      // Create new blog
      const newBlog = {
        id: Date.now().toString(),
        ...formData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        views: 0,
        likes: 0,
        commentCount: 0,
        wordCount,
        readingTime,
        characterCount,
        sentenceCount,
        paragraphCount,
        readabilityScore
      };
      localStorage.setItem('blogs', JSON.stringify([...blogs, newBlog]));
      
      // Remove from drafts
      const drafts = JSON.parse(localStorage.getItem('drafts')) || [];
      const updatedDrafts = drafts.filter(draft => draft.id !== newBlog.id);
      localStorage.setItem('drafts', JSON.stringify(updatedDrafts));
    }
    
    window.location.href = '/';
  };

  const generateExcerpt = () => {
    const excerpt = formData.content.substring(0, 150) + '...';
    setFormData({ ...formData, excerpt });
  };

  const generateSEOTitle = () => {
    if (!formData.title) return;
    const seoTitle = formData.title + ' | My Blog';
    setFormData({ ...formData, seoTitle });
  };

  const generateSEODescription = () => {
    if (!formData.excerpt) return;
    setFormData({ ...formData, seoDescription: formData.excerpt });
  };

  const createContainerStyle = {
    minHeight: '100vh',
    backgroundColor: darkMode ? '#1a1a1a' : '#f4f4f4',
    padding: '2rem 0'
  };

  const formWrapperStyle = {
    maxWidth: '900px',
    margin: '0 auto',
    background: darkMode ? '#2d2d2d' : 'white',
    padding: '2rem',
    borderRadius: '10px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    border: darkMode ? '1px solid #444' : 'none'
  };

  const inputStyle = {
    padding: '0.75rem',
    border: '2px solid #e1e8ed',
    borderRadius: '5px',
    fontSize: '1rem',
    transition: 'border-color 0.3s',
    backgroundColor: darkMode ? '#1a1a1a' : 'white',
    borderColor: darkMode ? '#444' : '#e1e8ed',
    color: darkMode ? '#ffffff' : '#333333',
    width: '100%'
  };

  const textareaStyle = {
    padding: '0.75rem',
    border: '2px solid #e1e8ed',
    borderRadius: '0 0 8px 8px',
    fontSize: '1rem',
    transition: 'border-color 0.3s',
    resize: 'vertical',
    fontFamily: 'monospace',
    minHeight: '400px',
    backgroundColor: darkMode ? '#1a1a1a' : 'white',
    borderColor: darkMode ? '#444' : '#e1e8ed',
    color: darkMode ? '#ffffff' : '#333333',
    width: '100%',
    lineHeight: '1.6'
  };

  const labelStyle = {
    marginBottom: '0.5rem',
    fontWeight: 'bold',
    color: darkMode ? '#ffffff' : '#2c3e50',
    display: 'block'
  };

  return (
    <>
      <Navbar darkMode={darkMode} setDarkMode={setDarkMode} />
      <div style={createContainerStyle}>
        <div style={formWrapperStyle}>
          <h1 style={{ color: darkMode ? '#ffffff' : '#2c3e50', marginBottom: '1rem' }}>
            {isEditing ? 'Edit Blog Post' : 'Create New Blog Post'}
          </h1>
          
          <AutoSaveIndicator lastSaved={lastSaved} isSaving={isSaving} darkMode={darkMode} />
          
          {/* Writing Statistics */}
          <div style={writingStatsStyles.statsContainer}>
            <div style={writingStatsStyles.statItem}>
              <span style={writingStatsStyles.statNumber}>{wordCount}</span>
              <span style={writingStatsStyles.statLabel}>Words</span>
            </div>
            <div style={writingStatsStyles.statItem}>
              <span style={writingStatsStyles.statNumber}>{characterCount}</span>
              <span style={writingStatsStyles.statLabel}>Characters</span>
            </div>
            <div style={writingStatsStyles.statItem}>
              <span style={writingStatsStyles.statNumber}>{sentenceCount}</span>
              <span style={writingStatsStyles.statLabel}>Sentences</span>
            </div>
            <div style={writingStatsStyles.statItem}>
              <span style={writingStatsStyles.statNumber}>{paragraphCount}</span>
              <span style={writingStatsStyles.statLabel}>Paragraphs</span>
            </div>
            <div style={writingStatsStyles.statItem}>
              <span style={writingStatsStyles.statNumber}>{readingTime}m</span>
              <span style={writingStatsStyles.statLabel}>Read Time</span>
            </div>
            <div style={writingStatsStyles.statItem}>
              <span style={{
                ...writingStatsStyles.statNumber,
                color: readabilityScore > 60 ? '#28a745' : readabilityScore > 30 ? '#ffc107' : '#dc3545'
              }}>
                {readabilityScore}
              </span>
              <span style={writingStatsStyles.statLabel}>Readability</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} style={formStyles.form}>
            {/* Basic Information */}
            <div style={formStyles.section}>
              <h3 style={{ color: darkMode ? '#ffffff' : '#2c3e50', marginBottom: '1rem' }}>Basic Information</h3>
              
              <div style={formStyles.formGroup}>
                <label htmlFor="title" style={labelStyle}>Title *</label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  style={inputStyle}
                  placeholder="Enter a compelling title..."
                />
              </div>

              <div style={formStyles.formRow}>
                <div style={formStyles.formGroup}>
                  <label htmlFor="author" style={labelStyle}>Author *</label>
                  <input
                    type="text"
                    id="author"
                    name="author"
                    value={formData.author}
                    onChange={handleChange}
                    required
                    style={inputStyle}
                    placeholder="Your name..."
                  />
                </div>

                <div style={formStyles.formGroup}>
                  <label htmlFor="category" style={labelStyle}>Category *</label>
                  <select
                    id="category"
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    style={inputStyle}
                  >
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={formStyles.formGroup}>
                <label htmlFor="tags" style={labelStyle}>Tags</label>
                <input
                  type="text"
                  id="tags"
                  name="tags"
                  value={formData.tags}
                  onChange={handleChange}
                  style={inputStyle}
                  placeholder="Separate tags with commas (e.g., technology, web-development)"
                />
                <small style={{ color: darkMode ? '#888' : '#666', marginTop: '0.25rem' }}>
                  Separate tags with commas
                </small>
              </div>
            </div>

            {/* Featured Image */}
            <div style={formStyles.section}>
              <h3 style={{ color: darkMode ? '#ffffff' : '#2c3e50', marginBottom: '1rem' }}>Featured Image</h3>
              <div style={formStyles.imageUpload}>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageUpload(e.target.files[0])}
                  style={formStyles.fileInput}
                />
                {formData.image ? (
                  <div style={formStyles.imagePreview}>
                    <img src={formData.image} alt="Preview" style={formStyles.previewImage} />
                    <button 
                      type="button" 
                      onClick={() => setFormData({...formData, image: ''})}
                      style={formStyles.removeImage}
                    >
                      Remove Image
                    </button>
                  </div>
                ) : (
                  <div 
                    style={formStyles.uploadPlaceholder}
                    onClick={() => document.querySelector('input[type="file"]').click()}
                  >
                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📷</div>
                    <span style={{ color: darkMode ? '#cccccc' : '#666' }}>Click to upload featured image</span>
                    <small style={{ color: darkMode ? '#888' : '#999', marginTop: '0.5rem' }}>
                      Recommended: 1200x630 pixels
                    </small>
                  </div>
                )}
              </div>
            </div>

            {/* SEO Optimization */}
            <div style={formStyles.section}>
              <h3 style={{ color: darkMode ? '#ffffff' : '#2c3e50', marginBottom: '1rem' }}>SEO Optimization</h3>
              
              <div style={formStyles.formGroup}>
                <div style={formStyles.labelRow}>
                  <label htmlFor="excerpt" style={labelStyle}>Excerpt</label>
                  <button 
                    type="button" 
                    onClick={generateExcerpt}
                    style={formStyles.autoGenerateButton}
                  >
                    Auto-generate
                  </button>
                </div>
                <textarea
                  id="excerpt"
                  name="excerpt"
                  value={formData.excerpt}
                  onChange={handleChange}
                  rows="3"
                  style={{...inputStyle, minHeight: '80px'}}
                  placeholder="Brief description of your post for search engines and social media..."
                />
              </div>

              <div style={formStyles.formRow}>
                <div style={formStyles.formGroup}>
                  <div style={formStyles.labelRow}>
                    <label htmlFor="seoTitle" style={labelStyle}>SEO Title</label>
                    <button 
                      type="button" 
                      onClick={generateSEOTitle}
                      style={formStyles.autoGenerateButton}
                    >
                      Auto-generate
                    </button>
                  </div>
                  <input
                    type="text"
                    id="seoTitle"
                    name="seoTitle"
                    value={formData.seoTitle}
                    onChange={handleChange}
                    style={inputStyle}
                    placeholder="Optimized title for search engines..."
                  />
                </div>

                <div style={formStyles.formGroup}>
                  <div style={formStyles.labelRow}>
                    <label htmlFor="seoDescription" style={labelStyle}>SEO Description</label>
                    <button 
                      type="button" 
                      onClick={generateSEODescription}
                      style={formStyles.autoGenerateButton}
                    >
                      Auto-generate
                    </button>
                  </div>
                  <textarea
                    id="seoDescription"
                    name="seoDescription"
                    value={formData.seoDescription}
                    onChange={handleChange}
                    rows="3"
                    style={{...inputStyle, minHeight: '80px'}}
                    placeholder="Meta description for search engines..."
                  />
                </div>
              </div>
            </div>
            
            {/* Content Editor */}
            <div style={formStyles.section}>
              <h3 style={{ color: darkMode ? '#ffffff' : '#2c3e50', marginBottom: '1rem' }}>Content</h3>
              
              <TextEditorToolbar 
                onFormat={handleFormat} 
                darkMode={darkMode}
                onImageUpload={handleImageUpload}
              />
              
              <textarea
                ref={textareaRef}
                id="content"
                name="content"
                value={formData.content}
                onChange={handleChange}
                required
                rows="20"
                style={textareaStyle}
                placeholder="Write your amazing content here... Use the toolbar above for formatting."
              />
              
              <div style={formStyles.markdownHelp}>
                <small style={{ color: darkMode ? '#888' : '#666' }}>
                  <strong>Markdown Tips:</strong> **bold**, *italic*, # Heading, ## Subheading, [link](url), - list items
                </small>
              </div>
            </div>
            
            {/* Form Actions */}
            <div style={formStyles.formActions}>
              <div style={formStyles.actionButtons}>
                <button type="submit" className="btn btn-primary" style={formStyles.publishButton}>
                  {isEditing ? 'Update Post' : 'Publish Post'}
                </button>
                <button 
                  type="button" 
                  onClick={saveDraft}
                  className="btn btn-secondary"
                >
                  Save Draft
                </button>
                <button 
                  type="button" 
                  onClick={() => window.location.href = '/'}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
              </div>
              
              <div style={formStyles.postInfo}>
                <span style={{ color: darkMode ? '#888' : '#666', fontSize: '0.9rem' }}>
                  {isEditing ? 'Editing existing post' : 'Creating new post'}
                </span>
              </div>
            </div>
          </form>
        </div>
      </div>

      <style jsx>{`
        @keyframes pulse {
          0% { opacity: 1; }
          50% { opacity: 0.5; }
          100% { opacity: 1; }
        }
      `}</style>
    </>
  );
}

// Style objects
const navStyles = {
  navContent: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  navLinks: {
    display: 'flex',
    gap: '1rem',
    alignItems: 'center'
  },
  logo: {
    color: 'white',
    fontSize: '1.5rem',
    fontWeight: 'bold',
    textDecoration: 'none'
  },
  navLink: {
    color: 'white',
    textDecoration: 'none',
    padding: '0.5rem 1rem',
    borderRadius: '5px',
    transition: 'background-color 0.3s'
  },
  themeToggle: {
    background: 'none',
    border: 'none',
    fontSize: '1.2rem',
    cursor: 'pointer',
    padding: '0.5rem',
    color: 'white'
  }
};

const formStyles = {
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2rem'
  },
  section: {
    padding: '1.5rem',
    background: 'rgba(0,0,0,0.02)',
    borderRadius: '8px',
    border: '1px solid rgba(0,0,0,0.05)'
  },
  formRow: {
    display: 'flex',
    gap: '1rem'
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    flex: '1'
  },
  labelRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '0.5rem'
  },
  formActions: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: '2rem',
    paddingTop: '1.5rem',
    borderTop: '2px solid #e1e8ed'
  },
  actionButtons: {
    display: 'flex',
    gap: '1rem'
  },
  publishButton: {
    padding: '0.75rem 2rem',
    fontSize: '1.1rem'
  },
  postInfo: {
    textAlign: 'right'
  },
  imageUpload: {
    border: '2px dashed #e1e8ed',
    borderRadius: '8px',
    padding: '2rem',
    textAlign: 'center',
    cursor: 'pointer',
    borderColor: '#e1e8ed',
    transition: 'border-color 0.3s'
  },
  fileInput: {
    display: 'none'
  },
  uploadPlaceholder: {
    fontSize: '1rem',
    cursor: 'pointer'
  },
  imagePreview: {
    position: 'relative',
    maxWidth: '500px',
    margin: '0 auto'
  },
  previewImage: {
    width: '100%',
    maxHeight: '300px',
    objectFit: 'cover',
    borderRadius: '8px'
  },
  removeImage: {
    position: 'absolute',
    top: '0.5rem',
    right: '0.5rem',
    background: 'rgba(220, 53, 69, 0.9)',
    color: 'white',
    border: 'none',
    padding: '0.5rem 1rem',
    borderRadius: '4px',
    cursor: 'pointer'
  },
  autoGenerateButton: {
    background: 'none',
    border: '1px solid #007bff',
    color: '#007bff',
    padding: '0.25rem 0.5rem',
    borderRadius: '3px',
    fontSize: '0.8rem',
    cursor: 'pointer'
  },
  markdownHelp: {
    marginTop: '0.5rem',
    padding: '0.5rem',
    background: 'rgba(0,123,255,0.1)',
    borderRadius: '4px'
  }
};

const writingStatsStyles = {
  statsContainer: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))',
    gap: '1rem',
    marginBottom: '1.5rem',
    padding: '1rem',
    background: 'rgba(0,0,0,0.02)',
    borderRadius: '8px',
    border: '1px solid rgba(0,0,0,0.05)'
  },
  statItem: {
    textAlign: 'center',
    padding: '0.5rem'
  },
  statNumber: {
    display: 'block',
    fontSize: '1.5rem',
    fontWeight: 'bold',
    color: '#007bff'
  },
  statLabel: {
    display: 'block',
    fontSize: '0.8rem',
    color: '#666',
    marginTop: '0.25rem'
  }
};