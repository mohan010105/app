import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import NoteCard from '../components/NoteCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { PlusCircle, Search, X } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const NotesPage = () => {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [notes, setNotes] = useState([]);
  const [filteredNotes, setFilteredNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState('');
  const [allTags, setAllTags] = useState([]);

  useEffect(() => {
    fetchNotes();
  }, []);

  useEffect(() => {
    filterNotes();
  }, [notes, searchQuery, selectedTag]);

  const fetchNotes = async () => {
    try {
      const response = await axios.get(`${API}/notes`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setNotes(response.data);
      extractTags(response.data);
    } catch (error) {
      toast.error('Failed to fetch notes');
      console.error('Failed to fetch notes:', error);
    } finally {
      setLoading(false);
    }
  };

  const extractTags = (notesData) => {
    const tags = new Set();
    notesData.forEach(note => {
      note.tags?.forEach(tag => tags.add(tag));
    });
    setAllTags(Array.from(tags));
  };

  const filterNotes = () => {
    let filtered = notes;

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        note =>
          note.title.toLowerCase().includes(query) ||
          note.content.toLowerCase().includes(query)
      );
    }

    if (selectedTag) {
      filtered = filtered.filter(note => note.tags?.includes(selectedTag));
    }

    setFilteredNotes(filtered);
  };

  const handleDelete = async (noteId) => {
    if (!window.confirm('Are you sure you want to delete this note?')) {
      return;
    }

    try {
      await axios.delete(`${API}/notes/${noteId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Note deleted successfully');
      fetchNotes();
    } catch (error) {
      toast.error('Failed to delete note');
      console.error('Failed to delete note:', error);
    }
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedTag('');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2" data-testid="notes-page-title">
              My Notes
            </h1>
            <p className="text-gray-600">
              {filteredNotes.length} {filteredNotes.length === 1 ? 'note' : 'notes'}
              {(searchQuery || selectedTag) && ' (filtered)'}
            </p>
          </div>
          <Button
            onClick={() => navigate('/notes/new')}
            data-testid="notes-create-btn"
          >
            <PlusCircle className="h-4 w-4 mr-2" />
            New Note
          </Button>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="space-y-4">
            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                type="text"
                placeholder="Search notes by title or content..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="notes-search-input"
              />
            </div>

            {/* Tags Filter */}
            {allTags.length > 0 && (
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">Filter by tag:</p>
                <div className="flex flex-wrap gap-2">
                  {allTags.map((tag, index) => (
                    <Badge
                      key={index}
                      variant={selectedTag === tag ? 'default' : 'secondary'}
                      className="cursor-pointer"
                      onClick={() => setSelectedTag(selectedTag === tag ? '' : tag)}
                      data-testid={`notes-filter-tag-${index}`}
                    >
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Active Filters */}
            {(searchQuery || selectedTag) && (
              <div className="flex items-center justify-between pt-2 border-t">
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <span>Active filters:</span>
                  {searchQuery && <Badge variant="outline">Search: {searchQuery}</Badge>}
                  {selectedTag && <Badge variant="outline">Tag: {selectedTag}</Badge>}
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearFilters}
                  data-testid="notes-clear-filters-btn"
                >
                  <X className="h-4 w-4 mr-1" />
                  Clear Filters
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Notes Grid */}
        {loading ? (
          <div className="text-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
          </div>
        ) : filteredNotes.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="notes-grid">
            {filteredNotes.map((note) => (
              <NoteCard key={note.id} note={note} onDelete={handleDelete} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-lg" data-testid="notes-empty-state">
            <div className="max-w-sm mx-auto">
              <Search className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                {searchQuery || selectedTag ? 'No notes found' : 'No notes yet'}
              </h3>
              <p className="text-gray-600 mb-6">
                {searchQuery || selectedTag
                  ? 'Try adjusting your search or filters'
                  : 'Create your first note to get started'}
              </p>
              {!searchQuery && !selectedTag && (
                <Button onClick={() => navigate('/notes/new')} data-testid="notes-empty-create-btn">
                  <PlusCircle className="h-4 w-4 mr-2" />
                  Create Note
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default NotesPage;