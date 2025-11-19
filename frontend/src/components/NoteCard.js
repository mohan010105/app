import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Edit, Trash2, Calendar } from 'lucide-react';
import { format } from 'date-fns';

const NoteCard = ({ note, onDelete }) => {
  const navigate = useNavigate();

  const handleEdit = () => {
    navigate(`/notes/${note.id}`);
  };

  const formattedDate = format(new Date(note.created_at), 'MMM dd, yyyy');

  return (
    <Card className="hover:shadow-lg transition-shadow duration-200" data-testid={`note-card-${note.id}`}>
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start">
          <CardTitle className="text-lg font-semibold text-gray-900" data-testid="note-card-title">
            {note.title}
          </CardTitle>
          <div className="flex space-x-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleEdit}
              data-testid="note-card-edit-btn"
            >
              <Edit className="h-4 w-4 text-blue-600" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onDelete(note.id)}
              data-testid="note-card-delete-btn"
            >
              <Trash2 className="h-4 w-4 text-red-600" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-gray-600 line-clamp-3 mb-3" data-testid="note-card-content">
          {note.content}
        </p>
        <div className="flex flex-wrap gap-2 mb-3">
          {note.tags && note.tags.map((tag, index) => (
            <Badge key={index} variant="secondary" className="text-xs" data-testid={`note-card-tag-${index}`}>
              {tag}
            </Badge>
          ))}
        </div>
        <div className="flex items-center text-xs text-gray-500">
          <Calendar className="h-3 w-3 mr-1" />
          <span data-testid="note-card-date">{formattedDate}</span>
        </div>
      </CardContent>
    </Card>
  );
};

export default NoteCard;