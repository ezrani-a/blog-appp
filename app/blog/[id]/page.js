// app/blog/[id]/page.js - ENHANCED BLOG POST WITH COMMENTS
'use client'
import { useState, useEffect } from 'react';

function Navbar({ darkMode, setDarkMode }) {
  return (
    <nav style={{...styles.navbar, ...(darkMode && darkStyles.navbar)}}>
      <div className="container">
        <div style={styles.navContent}>
          <a href="/" style={{...styles.logo, ...(darkMode && darkStyles.logo)}}>My Blog</a>
          <div style={styles.navLinks}>
            <a href="/" style={{...styles.navLink, ...(darkMode && darkStyles.navLink)}}>Home</a>
            <a href="/create" style={{...styles.navLink, ...(darkMode && darkStyles.navLink)}}>Create Post</a>
            <a href="/stats" style={{...styles.navLink, ...(darkMode && darkStyles.navLink)}}>Statistics</a>
            <button 
              onClick={() => setDarkMode(!darkMode)}
              style={styles.themeToggle}
            >
              {darkMode ? '☀️' : '🌙'}
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}

// Comments Component
function CommentsSection({ blogId, darkMode }) {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState({
    author: '',
    content: ''
  });
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyContent, setReplyContent] = useState('');

  useEffect(() => {
    const allComments = JSON.parse(localStorage.getItem('comments')) || {};
    setComments(allComments[blogId] || []);
  }, [blogId]);

  const addComment = (e) => {
    e.preventDefault();
    if (!newComment.author.trim() || !newComment.content.trim()) return;

    const comment = {
      id: Date.now().toString(),
      ...newComment,
      createdAt: new Date().toISOString(),
      likes: 0,
      replies: []
    };

    const allComments = JSON.parse(localStorage.getItem('comments')) || {};
    const blogComments = allComments[blogId] || [];
    const updatedComments = [...blogComments, comment];
    
    allComments[blogId] = updatedComments;
    localStorage.setItem('comments', JSON.stringify(allComments));
    setComments(updatedComments);
    
    // Update comment count in blog
    const blogs = JSON.parse(localStorage.getItem('blogs')) || [];
    const updatedBlogs = blogs.map(blog => 
      blog.id === blogId 
        ? { ...blog, commentCount: updatedComments.length }
        : blog
    );
    localStorage.setItem('blogs', JSON.stringify(updatedBlogs));
    
    setNewComment({ author: '', content: '' });
  };

  const addReply = (commentId, e) => {
    e.preventDefault();
    if (!replyContent.trim()) return;

    const reply = {
      id: Date.now().toString(),
      author: 'User', // In real app, this would be logged in user
      content: replyContent,
      createdAt: new Date().toISOString(),
      likes: 0
    };

    const allComments = JSON.parse(localStorage.getItem('comments')) || {};
    const updatedComments = comments.map(comment => 
      comment.id === commentId 
        ? { ...comment, replies: [...(comment.replies || []), reply] }
        : comment
    );
    
    allComments[blogId] = updatedComments;
    localStorage.setItem('comments', JSON.stringify(allComments));
    setComments(updatedComments);
    setReplyingTo(null);
    setReplyContent('');
  };

  const likeComment = (commentId, isReply = false, parentId = null) => {
    const allComments = JSON.parse(localStorage.getItem('comments')) || {};
    let updatedComments;

    if (isReply && parentId) {
      updatedComments = comments.map(comment => 
        comment.id === parentId 
          ? {
              ...comment,
              replies: comment.replies.map(reply =>
                reply.id === commentId
                  ? { ...reply, likes: (reply.likes || 0) + 1 }
                  : reply
              )
            }
          : comment
      );
    } else {
      updatedComments = comments.map(comment =>
        comment.id === commentId
          ? { ...comment, likes: (comment.likes || 0) + 1 }
          : comment
      );
    }

    allComments[blogId] = updatedComments;
    localStorage.setItem('comments', JSON.stringify(allComments));
    setComments(updatedComments);
  };

  return (
    <div style={styles.commentsSection}>
      <h3 style={{...styles.commentsTitle, ...(darkMode && darkStyles.text)}}>
        Comments ({comments.length})
      </h3>

      {/* Add Comment Form */}
      <form onSubmit={addComment} style={styles.commentForm}>
        <div style={styles.formRow}>
          <input
            type="text"
            placeholder="Your name"
            value={newComment.author}
            onChange={(e) => setNewComment({...newComment, author: e.target.value})}
            style={{...styles.commentInput, ...(darkMode && darkStyles.input)}}
            required
          />
        </div>
        <textarea
          placeholder="Write your comment..."
          value={newComment.content}
          onChange={(e) => setNewComment({...newComment, content: e.target.value})}
          rows="3"
          style={{...styles.commentTextarea, ...(darkMode && darkStyles.textarea)}}
          required
        />
        <button type="submit" className="btn btn-primary">Post Comment</button>
      </form>

      {/* Comments List */}
      <div style={styles.commentsList}>
        {comments.map(comment => (
          <div key={comment.id} style={{...styles.comment, ...(darkMode && darkStyles.comment)}}>
            <div style={styles.commentHeader}>
              <strong style={darkMode && darkStyles.text}>{comment.author}</strong>
              <span style={styles.commentDate}>
                {new Date(comment.createdAt).toLocaleDateString()}
              </span>
            </div>
            <p style={{...styles.commentContent, ...(darkMode && darkStyles.text)}}>
              {comment.content}
            </p>
            <div style={styles.commentActions}>
              <button 
                onClick={() => likeComment(comment.id)}
                style={styles.likeButton}
              >
                ❤️ {comment.likes || 0}
              </button>
              <button 
                onClick={() => setReplyingTo(replyingTo === comment.id ? null : comment.id)}
                style={styles.replyButton}
              >
                💬 Reply
              </button>
            </div>

            {/* Reply Form */}
            {replyingTo === comment.id && (
              <form onSubmit={(e) => addReply(comment.id, e)} style={styles.replyForm}>
                <textarea
                  placeholder="Write your reply..."
                  value={replyContent}
                  onChange={(e) => setReplyContent(e.target.value)}
                  rows="2"
                  style={{...styles.commentTextarea, ...(darkMode && darkStyles.textarea)}}
                  required
                />
                <div style={styles.replyActions}>
                  <button type="submit" className="btn btn-primary">Post Reply</button>
                  <button 
                    type="button" 
                    onClick={() => setReplyingTo(null)}
                    className="btn btn-secondary"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {/* Replies */}
            {comment.replies && comment.replies.length > 0 && (
              <div style={styles.replies}>
                {comment.replies.map(reply => (
                  <div key={reply.id} style={{...styles.reply, ...(darkMode && darkStyles.reply)}}>
                    <div style={styles.commentHeader}>
                      <strong style={darkMode && darkStyles.text}>{reply.author}</strong>
                      <span style={styles.commentDate}>
                        {new Date(reply.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p style={{...styles.commentContent, ...(darkMode && darkStyles.text)}}>
                      {reply.content}
                    </p>
                    <div style={styles.commentActions}>
                      <button 
                        onClick={() => likeComment(reply.id, true, comment.id)}
                        style={styles.likeButton}
                      >
                        ❤️ {reply.likes || 0}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {comments.length === 0 && (
        <p style={{...styles.noComments, ...(darkMode && darkStyles.text)}}>
          No comments yet. Be the first to comment!
        </p>
      )}
    </div>
  );
}

export default function BlogPost() {
  const [blog, setBlog] = useState(null);
  const [darkMode, setDarkMode] = useState(false);
  const [blogId, setBlogId] = useState(null);
  const [liked, setLiked] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem('darkMode');
    if (savedTheme) setDarkMode(JSON.parse(savedTheme));

    const path = window.location.pathname;
    const id = path.split('/').pop();
    setBlogId(id);

    const savedBlogs = JSON.parse(localStorage.getItem('blogs')) || [];
    const foundBlog = savedBlogs.find(b => b.id === id);
    
    if (foundBlog) {
      // Increment view count
      const updatedBlogs = savedBlogs.map(blog => 
        blog.id === id 
          ? { ...blog, views: (blog.views || 0) + 1 }
          : blog
      );
      localStorage.setItem('blogs', JSON.stringify(updatedBlogs));
      setBlog({ ...foundBlog, views: (foundBlog.views || 0) + 1 });
    }

    // Check if user liked this post
    const likedPosts = JSON.parse(localStorage.getItem('likedPosts')) || [];
    setLiked(likedPosts.includes(id));
  }, []);

  const likeBlog = () => {
    if (!blog) return;

    const savedBlogs = JSON.parse(localStorage.getItem('blogs')) || [];
    const likedPosts = JSON.parse(localStorage.getItem('likedPosts')) || [];
    
    let updatedLikes;
    let updatedLikedPosts;

    if (liked) {
      // Unlike
      updatedLikes = (blog.likes || 0) - 1;
      updatedLikedPosts = likedPosts.filter(id => id !== blogId);
    } else {
      // Like
      updatedLikes = (blog.likes || 0) + 1;
      updatedLikedPosts = [...likedPosts, blogId];
    }

    const updatedBlogs = savedBlogs.map(b => 
      b.id === blogId ? { ...b, likes: updatedLikes } : b
    );

    localStorage.setItem('blogs', JSON.stringify(updatedBlogs));
    localStorage.setItem('likedPosts', JSON.stringify(updatedLikedPosts));
    
    setBlog({ ...blog, likes: updatedLikes });
    setLiked(!liked);
  };

  const shareBlog = () => {
    if (navigator.share) {
      navigator.share({
        title: blog.title,
        text: blog.content.substring(0, 100),
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Link copied to clipboard!');
    }
  };

  const exportBlog = () => {
    const blogContent = `
# ${blog.title}

**By ${blog.author}** | ${new Date(blog.createdAt).toLocaleDateString()}
**Category:** ${blog.category}
**Reading Time:** ${blog.readingTime} min
**Words:** ${blog.wordCount}

---

${blog.content}

---

*Exported from My Blog on ${new Date().toLocaleDateString()}*
    `.trim();

    const blob = new Blob([blogContent], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${blog.title.toLowerCase().replace(/\s+/g, '-')}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (!blog) {
    return (
      <>
        <Navbar darkMode={darkMode} setDarkMode={setDarkMode} />
        <div style={{...styles.container, ...(darkMode && darkStyles.container)}}>
          <div style={{...styles.notFound, ...(darkMode && darkStyles.notFound)}}>
            <h2>Blog post not found</h2>
            <p>The blog post you're looking for doesn't exist.</p>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar darkMode={darkMode} setDarkMode={setDarkMode} />
      <div style={{...styles.container, ...(darkMode && darkStyles.container)}}>
        <article style={{...styles.blogPost, ...(darkMode && darkStyles.blogPost)}}>
          {/* Blog Header */}
          <header style={styles.blogHeader}>
            {blog.image && (
              <img 
                src={blog.image} 
                alt={blog.title}
                style={styles.blogImage}
              />
            )}
            
            <div style={styles.categoryTag}>
              {blog.category}
            </div>
            
            <h1 style={{...styles.blogTitle, ...(darkMode && darkStyles.text)}}>
              {blog.title}
            </h1>
            
            <div style={styles.blogMeta}>
              <div style={styles.authorInfo}>
                <span style={styles.blogAuthor}>By {blog.author}</span>
                <span style={styles.blogDate}>
                  Published on {new Date(blog.createdAt).toLocaleDateString()}
                </span>
                {blog.updatedAt !== blog.createdAt && (
                  <span style={styles.blogDate}>
                    Updated on {new Date(blog.updatedAt).toLocaleDateString()}
                  </span>
                )}
              </div>
              
              <div style={styles.blogStats}>
                <span style={styles.stat}>👁️ {blog.views || 0} views</span>
                <span style={styles.stat}>💬 {blog.commentCount || 0} comments</span>
                <span style={styles.stat}>❤️ {blog.likes || 0} likes</span>
                <span style={styles.stat}>⏱️ {blog.readingTime || 1} min read</span>
              </div>
            </div>
          </header>

          {/* Blog Content */}
          <div style={{...styles.blogContent, ...(darkMode && darkStyles.text)}}>
            {blog.content.split('\n').map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>

          {/* Blog Actions */}
          <div style={styles.blogActions}>
            <button 
              onClick={likeBlog}
              className={`btn ${liked ? 'btn-danger' : 'btn-secondary'}`}
            >
              {liked ? '❤️ Liked' : '🤍 Like'} ({blog.likes || 0})
            </button>
            <button 
              onClick={shareBlog}
              className="btn btn-secondary"
            >
              📤 Share
            </button>
            <button 
              onClick={exportBlog}
              className="btn btn-secondary"
            >
              💾 Export
            </button>
            <a 
              href={`/create?id=${blog.id}`}
              className="btn btn-secondary"
            >
              ✏️ Edit
            </a>
            <button 
              onClick={() => {
                if (confirm('Are you sure you want to delete this blog post?')) {
                  const savedBlogs = JSON.parse(localStorage.getItem('blogs')) || [];
                  const updatedBlogs = savedBlogs.filter(b => b.id !== blogId);
                  localStorage.setItem('blogs', JSON.stringify(updatedBlogs));
                  
                  // Also delete associated comments
                  const comments = JSON.parse(localStorage.getItem('comments')) || {};
                  delete comments[blogId];
                  localStorage.setItem('comments', JSON.stringify(comments));
                  
                  window.location.href = '/';
                }
              }}
              className="btn btn-danger"
            >
              🗑️ Delete
            </button>
          </div>
        </article>

        {/* Comments Section */}
        <CommentsSection blogId={blogId} darkMode={darkMode} />
      </div>
    </>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#f4f4f4',
    padding: '2rem 0'
  },
  blogPost: {
    maxWidth: '800px',
    margin: '0 auto 3rem',
    background: 'white',
    padding: '3rem',
    borderRadius: '10px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
  },
  blogHeader: {
    marginBottom: '2rem',
    borderBottom: '2px solid #e1e8ed',
    paddingBottom: '1rem'
  },
  blogImage: {
    width: '100%',
    maxHeight: '400px',
    objectFit: 'cover',
    borderRadius: '10px',
    marginBottom: '1rem'
  },
  categoryTag: {
    display: 'inline-block',
    background: '#007bff',
    color: 'white',
    padding: '0.5rem 1rem',
    borderRadius: '20px',
    fontSize: '0.9rem',
    marginBottom: '1rem'
  },
  blogTitle: {
    color: '#2c3e50',
    fontSize: '2.5rem',
    marginBottom: '1rem',
    lineHeight: '1.2'
  },
  blogMeta: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    flexWrap: 'wrap',
    gap: '1rem'
  },
  authorInfo: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem'
  },
  blogAuthor: {
    fontWeight: 'bold',
    color: '#2c3e50'
  },
  blogDate: {
    color: '#7f8c8d',
    fontSize: '0.9rem'
  },
  blogStats: {
    display: 'flex',
    gap: '1rem',
    flexWrap: 'wrap'
  },
  stat: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.25rem',
    fontSize: '0.9rem',
    color: '#666'
  },
  blogContent: {
    lineHeight: '1.8',
    fontSize: '1.1rem',
    color: '#2c3e50',
    marginBottom: '2rem'
  },
  blogActions: {
    display: 'flex',
    gap: '1rem',
    marginTop: '3rem',
    paddingTop: '2rem',
    borderTop: '2px solid #e1e8ed',
    flexWrap: 'wrap'
  },
  notFound: {
    textAlign: 'center',
    padding: '4rem 2rem',
    background: 'white',
    borderRadius: '10px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    maxWidth: '600px',
    margin: '0 auto'
  },
  navbar: {
    backgroundColor: '#2c3e50',
    padding: '1rem 0',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    position: 'sticky',
    top: 0,
    zIndex: 1000
  },
  navContent: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  logo: {
    color: 'white',
    fontSize: '1.5rem',
    fontWeight: 'bold',
    textDecoration: 'none'
  },
  navLinks: {
    display: 'flex',
    gap: '1rem',
    alignItems: 'center'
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
    padding: '0.5rem'
  },
  // Comments Styles
  commentsSection: {
    maxWidth: '800px',
    margin: '0 auto',
    background: 'white',
    padding: '2rem',
    borderRadius: '10px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
  },
  commentsTitle: {
    color: '#2c3e50',
    marginBottom: '1.5rem',
    fontSize: '1.5rem'
  },
  commentForm: {
    marginBottom: '2rem'
  },
  formRow: {
    marginBottom: '1rem'
  },
  commentInput: {
    width: '100%',
    padding: '0.75rem',
    border: '2px solid #e1e8ed',
    borderRadius: '5px',
    fontSize: '1rem'
  },
  commentTextarea: {
    width: '100%',
    padding: '0.75rem',
    border: '2px solid #e1e8ed',
    borderRadius: '5px',
    fontSize: '1rem',
    resize: 'vertical',
    fontFamily: 'inherit'
  },
  commentsList: {
    spaceY: '1rem'
  },
  comment: {
    background: '#f8f9fa',
    padding: '1.5rem',
    borderRadius: '10px',
    marginBottom: '1rem'
  },
  commentHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '0.5rem'
  },
  commentDate: {
    color: '#7f8c8d',
    fontSize: '0.8rem'
  },
  commentContent: {
    color: '#2c3e50',
    lineHeight: '1.6',
    marginBottom: '1rem'
  },
  commentActions: {
    display: 'flex',
    gap: '1rem'
  },
  likeButton: {
    background: 'none',
    border: 'none',
    color: '#666',
    cursor: 'pointer',
    fontSize: '0.8rem',
    display: 'flex',
    alignItems: 'center',
    gap: '0.25rem'
  },
  replyButton: {
    background: 'none',
    border: 'none',
    color: '#666',
    cursor: 'pointer',
    fontSize: '0.8rem',
    display: 'flex',
    alignItems: 'center',
    gap: '0.25rem'
  },
  replyForm: {
    marginTop: '1rem',
    paddingLeft: '1rem',
    borderLeft: '3px solid #007bff'
  },
  replyActions: {
    display: 'flex',
    gap: '0.5rem',
    marginTop: '0.5rem'
  },
  replies: {
    marginTop: '1rem',
    paddingLeft: '1rem',
    borderLeft: '2px solid #e1e8ed'
  },
  reply: {
    background: 'white',
    padding: '1rem',
    borderRadius: '8px',
    marginBottom: '0.5rem',
    border: '1px solid #e1e8ed'
  },
  noComments: {
    textAlign: 'center',
    color: '#7f8c8d',
    fontStyle: 'italic',
    padding: '2rem'
  }
};

const darkStyles = {
  container: {
    backgroundColor: '#1a1a1a'
  },
  blogPost: {
    background: '#2d2d2d',
    border: '1px solid #444'
  },
  text: {
    color: '#ffffff'
  },
  notFound: {
    background: '#2d2d2d',
    border: '1px solid #444'
  },
  navbar: {
    backgroundColor: '#1a1a1a',
    borderBottom: '1px solid #333'
  },
  logo: {
    color: '#ffffff'
  },
  navLink: {
    color: '#ffffff'
  },
  commentsSection: {
    background: '#2d2d2d',
    border: '1px solid #444'
  },
  input: {
    background: '#1a1a1a',
    borderColor: '#444',
    color: '#ffffff'
  },
  textarea: {
    background: '#1a1a1a',
    borderColor: '#444',
    color: '#ffffff'
  },
  comment: {
    background: '#1a1a1a',
    border: '1px solid #444'
  },
  reply: {
    background: '#1a1a1a',
    border: '1px solid #444'
  }
};