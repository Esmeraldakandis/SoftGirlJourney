import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Loader2, LogOut, Users, DollarSign, MapPin, Calendar, FileText, Plus, Edit, Trash2, Eye, Heart } from "lucide-react";
import { Booking, Tour, BlogPost } from "@shared/schema";
import { format } from "date-fns";
import { Link } from "wouter";
import { useState } from "react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function AdminDashboard() {
  const { user, logoutMutation } = useAuth();
  const { toast } = useToast();
  const [blogDialogOpen, setBlogDialogOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<BlogPost | null>(null);
  const [blogForm, setBlogForm] = useState({
    title: "",
    slug: "",
    excerpt: "",
    content: "",
    coverImage: "",
    tags: "",
  });

  const { data: bookings, isLoading: bookingsLoading } = useQuery<Booking[]>({
    queryKey: ["/api/bookings"],
  });

  const { data: tours, isLoading: toursLoading } = useQuery<Tour[]>({
    queryKey: ["/api/tours"],
  });

  const { data: blogPosts, isLoading: blogLoading } = useQuery<BlogPost[]>({
    queryKey: ["/api/admin/blog/posts"],
  });

  const createBlogMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/admin/blog/posts", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/blog/posts"] });
      setBlogDialogOpen(false);
      resetBlogForm();
      toast({ title: "Blog post created!" });
    },
    onError: () => {
      toast({ title: "Failed to create blog post", variant: "destructive" });
    },
  });

  const updateBlogMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const response = await apiRequest("PATCH", `/api/admin/blog/posts/${id}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/blog/posts"] });
      setBlogDialogOpen(false);
      setEditingPost(null);
      resetBlogForm();
      toast({ title: "Blog post updated!" });
    },
    onError: () => {
      toast({ title: "Failed to update blog post", variant: "destructive" });
    },
  });

  const deleteBlogMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/admin/blog/posts/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/blog/posts"] });
      toast({ title: "Blog post deleted!" });
    },
    onError: () => {
      toast({ title: "Failed to delete blog post", variant: "destructive" });
    },
  });

  const resetBlogForm = () => {
    setBlogForm({ title: "", slug: "", excerpt: "", content: "", coverImage: "", tags: "" });
  };

  const handleEditPost = (post: BlogPost) => {
    setEditingPost(post);
    setBlogForm({
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt,
      content: post.content,
      coverImage: post.coverImage || "",
      tags: post.tags?.join(", ") || "",
    });
    setBlogDialogOpen(true);
  };

  const handleSavePost = (publish: boolean = false) => {
    const postData = {
      ...blogForm,
      tags: blogForm.tags.split(",").map(t => t.trim()).filter(Boolean),
      status: publish ? "published" : "draft",
    };

    if (editingPost) {
      updateBlogMutation.mutate({ id: editingPost.id, data: postData });
    } else {
      createBlogMutation.mutate(postData);
    }
  };

  const generateSlug = (title: string) => {
    return title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  };

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "paid":
        return <Badge className="bg-green-500 text-white">Paid</Badge>;
      case "pending":
        return <Badge variant="secondary">Pending</Badge>;
      case "awaiting_payment":
        return <Badge className="bg-yellow-500 text-white">Awaiting Payment</Badge>;
      case "failed":
        return <Badge variant="destructive">Failed</Badge>;
      case "expired":
        return <Badge variant="outline">Expired</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const totalRevenue = bookings
    ?.filter((b) => b.paymentStatus === "paid")
    .reduce((sum, b) => sum + b.totalPrice, 0) || 0;

  const totalBookings = bookings?.length || 0;
  const paidBookings = bookings?.filter((b) => b.paymentStatus === "paid").length || 0;

  if (bookingsLoading || toursLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold text-primary">Admin Dashboard</h1>
            <p className="text-sm text-muted-foreground">Soft Girl Travels</p>
          </div>
          <div className="flex items-center gap-4 flex-wrap">
            <span className="text-sm text-muted-foreground">
              Welcome, {user?.username}
            </span>
            <Link href="/">
              <Button variant="outline" size="sm" data-testid="button-view-site">
                View Site
              </Button>
            </Link>
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              disabled={logoutMutation.isPending}
              data-testid="button-logout"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-total-revenue">
                ${totalRevenue.toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground">From {paidBookings} paid bookings</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
              <CardTitle className="text-sm font-medium">Total Bookings</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-total-bookings">
                {totalBookings}
              </div>
              <p className="text-xs text-muted-foreground">{paidBookings} confirmed</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
              <CardTitle className="text-sm font-medium">Active Tours</CardTitle>
              <MapPin className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-total-tours">
                {tours?.length || 0}
              </div>
              <p className="text-xs text-muted-foreground">Destinations available</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="bookings" className="space-y-4">
          <TabsList>
            <TabsTrigger value="bookings" data-testid="tab-bookings">
              <Users className="w-4 h-4 mr-2" />
              Bookings
            </TabsTrigger>
            <TabsTrigger value="tours" data-testid="tab-tours">
              <MapPin className="w-4 h-4 mr-2" />
              Tours
            </TabsTrigger>
            <TabsTrigger value="blog" data-testid="tab-blog">
              <FileText className="w-4 h-4 mr-2" />
              Blog
            </TabsTrigger>
          </TabsList>

          <TabsContent value="bookings">
            <Card>
              <CardHeader>
                <CardTitle>Recent Bookings</CardTitle>
                <CardDescription>
                  View and manage all tour bookings
                </CardDescription>
              </CardHeader>
              <CardContent>
                {bookings && bookings.length > 0 ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Customer</TableHead>
                        <TableHead>Tour</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Travelers</TableHead>
                        <TableHead>Total</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {bookings.map((booking) => (
                        <TableRow key={booking.id} data-testid={`row-booking-${booking.id}`}>
                          <TableCell>
                            <div>
                              <div className="font-medium">
                                {booking.firstName} {booking.lastName}
                              </div>
                              <div className="text-sm text-muted-foreground">
                                {booking.email}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>{booking.tourName}</TableCell>
                          <TableCell>
                            {format(new Date(booking.startDate), "MMM d, yyyy")}
                          </TableCell>
                          <TableCell>{booking.travelers}</TableCell>
                          <TableCell>${booking.totalPrice.toLocaleString()}</TableCell>
                          <TableCell>{getStatusBadge(booking.paymentStatus)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    No bookings yet
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="tours">
            <Card>
              <CardHeader>
                <CardTitle>Tour Packages</CardTitle>
                <CardDescription>
                  View all available tour packages
                </CardDescription>
              </CardHeader>
              <CardContent>
                {tours && tours.length > 0 ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Location</TableHead>
                        <TableHead>Duration</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Max People</TableHead>
                        <TableHead>Price</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {tours.map((tour) => (
                        <TableRow key={tour.id} data-testid={`row-tour-${tour.id}`}>
                          <TableCell className="font-medium">{tour.name}</TableCell>
                          <TableCell>{tour.location}</TableCell>
                          <TableCell>{tour.duration}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className="capitalize">
                              {tour.category}
                            </Badge>
                          </TableCell>
                          <TableCell>{tour.maxPeople}</TableCell>
                          <TableCell>${tour.price.toLocaleString()}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    No tours available
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="blog">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between gap-4 flex-wrap">
                <div>
                  <CardTitle>Blog Posts</CardTitle>
                  <CardDescription>
                    Create and manage blog content
                  </CardDescription>
                </div>
                <Dialog open={blogDialogOpen} onOpenChange={(open) => {
                  setBlogDialogOpen(open);
                  if (!open) {
                    setEditingPost(null);
                    resetBlogForm();
                  }
                }}>
                  <DialogTrigger asChild>
                    <Button data-testid="button-new-post">
                      <Plus className="w-4 h-4 mr-2" />
                      New Post
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle className="flex items-center gap-2">
                        <Heart className="h-5 w-5 text-primary" />
                        {editingPost ? "Edit Blog Post" : "Create New Post"}
                      </DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="title">Title</Label>
                        <Input
                          id="title"
                          value={blogForm.title}
                          onChange={(e) => {
                            setBlogForm({ 
                              ...blogForm, 
                              title: e.target.value,
                              slug: editingPost ? blogForm.slug : generateSlug(e.target.value)
                            });
                          }}
                          placeholder="Enter post title..."
                          data-testid="input-blog-title"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="slug">Slug</Label>
                        <Input
                          id="slug"
                          value={blogForm.slug}
                          onChange={(e) => setBlogForm({ ...blogForm, slug: e.target.value })}
                          placeholder="url-friendly-slug"
                          data-testid="input-blog-slug"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="excerpt">Excerpt</Label>
                        <Textarea
                          id="excerpt"
                          value={blogForm.excerpt}
                          onChange={(e) => setBlogForm({ ...blogForm, excerpt: e.target.value })}
                          placeholder="Brief summary of the post..."
                          className="resize-none"
                          rows={2}
                          data-testid="input-blog-excerpt"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="content">Content</Label>
                        <Textarea
                          id="content"
                          value={blogForm.content}
                          onChange={(e) => setBlogForm({ ...blogForm, content: e.target.value })}
                          placeholder="Write your blog post content..."
                          className="resize-none"
                          rows={10}
                          data-testid="input-blog-content"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="coverImage">Cover Image URL</Label>
                        <Input
                          id="coverImage"
                          value={blogForm.coverImage}
                          onChange={(e) => setBlogForm({ ...blogForm, coverImage: e.target.value })}
                          placeholder="https://example.com/image.jpg"
                          data-testid="input-blog-cover"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="tags">Tags (comma-separated)</Label>
                        <Input
                          id="tags"
                          value={blogForm.tags}
                          onChange={(e) => setBlogForm({ ...blogForm, tags: e.target.value })}
                          placeholder="travel, tips, destinations"
                          data-testid="input-blog-tags"
                        />
                      </div>
                      <div className="flex gap-2 justify-end flex-wrap pt-4">
                        <Button
                          variant="outline"
                          onClick={() => handleSavePost(false)}
                          disabled={createBlogMutation.isPending || updateBlogMutation.isPending || !blogForm.title || !blogForm.slug || !blogForm.excerpt || !blogForm.content}
                          data-testid="button-save-draft"
                        >
                          Save as Draft
                        </Button>
                        <Button
                          onClick={() => handleSavePost(true)}
                          disabled={createBlogMutation.isPending || updateBlogMutation.isPending || !blogForm.title || !blogForm.slug || !blogForm.excerpt || !blogForm.content}
                          data-testid="button-publish"
                        >
                          {createBlogMutation.isPending || updateBlogMutation.isPending ? (
                            <Loader2 className="h-4 w-4 animate-spin mr-2" />
                          ) : null}
                          Publish
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent>
                {blogLoading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                ) : blogPosts && blogPosts.length > 0 ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Title</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Created</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {blogPosts.map((post) => (
                        <TableRow key={post.id} data-testid={`row-blog-${post.id}`}>
                          <TableCell>
                            <div>
                              <div className="font-medium">{post.title}</div>
                              <div className="text-sm text-muted-foreground">/{post.slug}</div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant={post.status === "published" ? "default" : "secondary"}>
                              {post.status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {post.createdAt ? format(new Date(post.createdAt), "MMM d, yyyy") : "-"}
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              {post.status === "published" && (
                                <Link href={`/blog/${post.slug}`} target="_blank">
                                  <Button size="icon" variant="ghost" data-testid={`button-view-${post.id}`}>
                                    <Eye className="h-4 w-4" />
                                  </Button>
                                </Link>
                              )}
                              <Button
                                size="icon"
                                variant="ghost"
                                onClick={() => handleEditPost(post)}
                                data-testid={`button-edit-${post.id}`}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                size="icon"
                                variant="ghost"
                                onClick={() => deleteBlogMutation.mutate(post.id)}
                                disabled={deleteBlogMutation.isPending}
                                data-testid={`button-delete-${post.id}`}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No blog posts yet</p>
                    <p className="text-sm">Click "New Post" to create your first post!</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
