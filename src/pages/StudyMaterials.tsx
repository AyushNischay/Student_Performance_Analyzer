import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  GraduationCap,
  LogOut,
  Search,
  BookOpen,
  Video,
  FileText,
  Newspaper,
  Brain,
  Star,
  Eye,
  Clock,
  File,
  Bookmark,
  TrendingUp,
  TrendingDown
} from 'lucide-react';
import { mockSubjects, mockStudyMaterials, StudyMaterial } from '@/data/mockData';
import { toast } from 'sonner';

export default function StudyMaterials() {
  const { logout, user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const [materials, setMaterials] = useState<StudyMaterial[]>(mockStudyMaterials);

  const getTypeIcon = (type: string) => {
    const icons = {
      video: Video,
      pdf: FileText,
      article: Newspaper,
      practice: Brain
    };
    return icons[type as keyof typeof icons] || BookOpen;
  };

  const toggleBookmark = (id: string) => {
    setMaterials(
      materials.map((m) =>
        m.id === id ? { ...m, isBookmarked: !m.isBookmarked } : m
      )
    );
    toast.success('Bookmark updated!');
  };

  const filteredMaterials = materials.filter((material) => {
    const matchesSearch =
      material.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      material.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = typeFilter === 'all' || material.type === typeFilter;
    const matchesSubject = !selectedSubject || material.subject === selectedSubject;
    return matchesSearch && matchesType && matchesSubject;
  });

  const bookmarkedMaterials = materials.filter((m) => m.isBookmarked);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-card border-b shadow-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Study Materials</h1>
              <p className="text-sm text-muted-foreground">Personalized learning resources</p>
            </div>
          </div>
          <Button onClick={logout} variant="outline" size="sm">
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Subjects Needing Attention */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Subjects Needing Attention</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {mockSubjects.map((subject, index) => {
                const needsAttention = subject.marks < subject.average;
                const trend = subject.marks > subject.average + 5 ? 'up' : subject.marks < subject.average - 5 ? 'down' : 'stable';
                
                return (
                  <Card
                    key={index}
                    className={`cursor-pointer hover-lift ${
                      selectedSubject === subject.name ? 'ring-2 ring-primary' : ''
                    }`}
                    onClick={() => setSelectedSubject(selectedSubject === subject.name ? null : subject.name)}
                  >
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-semibold">{subject.name}</h4>
                        {trend === 'up' && <TrendingUp className="w-4 h-4 text-success" />}
                        {trend === 'down' && <TrendingDown className="w-4 h-4 text-destructive" />}
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Your Score:</span>
                          <span className="font-medium">{subject.marks}%</span>
                        </div>
                        <Progress value={subject.marks} className="h-2" />
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Class Avg:</span>
                          <span className="font-medium">{subject.average}%</span>
                        </div>
                        {needsAttention && (
                          <Badge variant="outline" className="text-xs">
                            Needs focus
                          </Badge>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Search and Filters */}
        <Card className="mb-8">
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row gap-4 mb-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search materials..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                variant={typeFilter === 'all' ? 'default' : 'outline'}
                onClick={() => setTypeFilter('all')}
                size="sm"
              >
                All
              </Button>
              <Button
                variant={typeFilter === 'video' ? 'default' : 'outline'}
                onClick={() => setTypeFilter('video')}
                size="sm"
              >
                <Video className="w-4 h-4 mr-2" />
                Videos
              </Button>
              <Button
                variant={typeFilter === 'pdf' ? 'default' : 'outline'}
                onClick={() => setTypeFilter('pdf')}
                size="sm"
              >
                <FileText className="w-4 h-4 mr-2" />
                PDFs
              </Button>
              <Button
                variant={typeFilter === 'article' ? 'default' : 'outline'}
                onClick={() => setTypeFilter('article')}
                size="sm"
              >
                <Newspaper className="w-4 h-4 mr-2" />
                Articles
              </Button>
              <Button
                variant={typeFilter === 'practice' ? 'default' : 'outline'}
                onClick={() => setTypeFilter('practice')}
                size="sm"
              >
                <Brain className="w-4 h-4 mr-2" />
                Practice
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Materials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {filteredMaterials.map((material) => {
            const TypeIcon = getTypeIcon(material.type);
            return (
              <Card key={material.id} className="hover-lift overflow-hidden">
                <div className="relative h-48 bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                  <TypeIcon className="w-16 h-16 text-white opacity-50" />
                  {material.duration && (
                    <Badge className="absolute bottom-2 right-2 bg-black/50 text-white border-0">
                      <Clock className="w-3 h-3 mr-1" />
                      {material.duration}
                    </Badge>
                  )}
                  {material.pages && (
                    <Badge className="absolute bottom-2 right-2 bg-black/50 text-white border-0">
                      <File className="w-3 h-3 mr-1" />
                      {material.pages} pages
                    </Badge>
                  )}
                </div>
                <CardContent className="pt-4">
                  <div className="flex items-start justify-between mb-2">
                    <h4 className="font-semibold text-lg line-clamp-2">{material.title}</h4>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0"
                      onClick={() => toggleBookmark(material.id)}
                    >
                      <Bookmark
                        className={`w-4 h-4 ${
                          material.isBookmarked ? 'fill-primary text-primary' : ''
                        }`}
                      />
                    </Button>
                  </div>
                  <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                    {material.description}
                  </p>
                  <div className="flex items-center gap-2 mb-3">
                    <Badge variant="outline">{material.type}</Badge>
                    <Badge
                      className={
                        material.difficulty === 'beginner'
                          ? 'bg-success text-success-foreground'
                          : material.difficulty === 'intermediate'
                          ? 'bg-warning text-warning-foreground'
                          : 'bg-destructive text-destructive-foreground'
                      }
                    >
                      {material.difficulty}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      <span>{material.rating}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Eye className="w-4 h-4" />
                      <span>{material.views}</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1 mb-3">
                    {material.topics.map((topic, i) => (
                      <Badge key={i} variant="secondary" className="text-xs">
                        {topic}
                      </Badge>
                    ))}
                  </div>
                  <Button className="w-full gradient-primary">
                    {material.type === 'video' && 'Watch Now'}
                    {material.type === 'pdf' && 'Download'}
                    {material.type === 'article' && 'Read'}
                    {material.type === 'practice' && 'Start Practice'}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Bookmarked Materials */}
        {bookmarkedMaterials.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Bookmarked Materials</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {bookmarkedMaterials.map((material) => {
                  const TypeIcon = getTypeIcon(material.type);
                  return (
                    <div
                      key={material.id}
                      className="flex items-center gap-4 p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                    >
                      <TypeIcon className="w-8 h-8 text-primary" />
                      <div className="flex-1">
                        <h4 className="font-semibold">{material.title}</h4>
                        <p className="text-sm text-muted-foreground">{material.subject}</p>
                      </div>
                      <Button size="sm" className="gradient-primary">View</Button>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
