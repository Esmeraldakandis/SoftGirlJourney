import { useEffect, useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Calendar, User, Heart, ArrowRight, Search, BookOpen } from "lucide-react";
import { SurveyChat } from "@/components/SurveyChat";
import type { BlogPost } from "@shared/schema";
import { format } from "date-fns";

function PostSkeleton() {
  return (
    <Card className="overflow-hidden">
      <Skeleton className="h-48 w-full" />
      <CardContent className="pt-4 space-y-3">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
      </CardContent>
    </Card>
  );
}

export default function Blog() {
  const { data: posts = [], isLoading } = useQuery<BlogPost[]>({
    queryKey: ["/api/blog/posts"],
  });

  const [search, setSearch] = useState("");
  const [activeTag, setActiveTag] = useState<string | null>(null);

  useEffect(() => {
    document.title = "Travel Blog — Stories, Tips & Guides | Soft Girl Travels";
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement("meta");
      (meta as HTMLMetaElement).name = "description";
      document.head.appendChild(meta);
    }
    meta.setAttribute("content", "Explore travel stories, destination guides, packing tips, and inspiration from the Soft Girl Travels blog. Your next adventure starts here.");
  }, []);

  // Collect all unique tags
  const allTags = useMemo(() => {
    const tagSet = new Set<string>();
    posts.forEach(p => (p.tags ?? []).forEach(t => tagSet.add(t)));
    return Array.from(tagSet).slice(0, 10);
  }, [posts]);

  // Featured post (first)
  const featured = posts.find(p => p.status === "published");

  // Filter posts
  const filtered = useMemo(() => {
    let list = posts.filter(p => p.status === "published");
    if (activeTag) list = list.filter(p => (p.tags ?? []).includes(activeTag));
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(p =>
        p.title.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q)
      );
    }
    return list;
  }, [posts, activeTag, search]);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-16">

        {/* Hero */}
        <section className="bg-gradient-to-br from-pink-50 via-rose-50 to-background dark:from-pink-950/20 dark:via-rose-950/10 py-20 px-4">
          <div className="container mx-auto max-w-4xl text-center">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-1.5 rounded-full text-sm font-semibold mb-5">
              <BookOpen className="w-4 h-4" />
              The Soft Girl Blog
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4" data-testid="text-blog-title">
              Travel Stories, Tips & Guides
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
              Destination inspo, packing hacks, and real travel experiences curated by Esmeralda and the Soft Girl Travels community.
            </p>

            {/* Search */}
            <div className="relative max-w-md mx-auto">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search posts…"
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="pl-10"
                data-testid="input-blog-search"
              />
            </div>
          </div>
        </section>

        {/* Tag filters */}
        {allTags.length > 0 && (
          <section className="py-5 px-4 border-b border-border bg-background sticky top-16 z-30 shadow-sm">
            <div className="container mx-auto max-w-7xl flex items-center gap-2 flex-wrap">
              <Button
                variant={activeTag === null ? "default" : "outline"}
                size="sm"
                onClick={() => setActiveTag(null)}
                data-testid="button-tag-all"
              >
                All
              </Button>
              {allTags.map(tag => (
                <Button
                  key={tag}
                  variant={activeTag === tag ? "default" : "outline"}
                  size="sm"
                  onClick={() => setActiveTag(tag === activeTag ? null : tag)}
                  data-testid={`button-tag-${tag}`}
                >
                  {tag}
                </Button>
              ))}
            </div>
          </section>
        )}

        {/* Featured post */}
        {!isLoading && featured && !search && !activeTag && (
          <section className="py-10 px-4">
            <div className="container mx-auto max-w-7xl">
              <p className="text-xs font-semibold text-primary uppercase tracking-widest mb-4">✨ Featured</p>
              <Link href={`/blog/${featured.slug}`}>
                <Card className="group overflow-hidden cursor-pointer hover:shadow-xl transition-all duration-300" data-testid={`card-featured-${featured.id}`}>
                  <div className="grid md:grid-cols-2">
                    {/* Image */}
                    <div className="relative h-64 md:h-auto overflow-hidden bg-gradient-to-br from-pink-100 to-rose-200 dark:from-pink-900 dark:to-rose-950">
                      {featured.coverImage ? (
                        <img
                          src={featured.coverImage}
                          alt={featured.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="flex items-center justify-center h-full">
                          <Heart className="w-16 h-16 text-primary/30" />
                        </div>
                      )}
                    </div>
                    {/* Content */}
                    <CardContent className="p-8 flex flex-col justify-center">
                      <div className="flex flex-wrap gap-2 mb-3">
                        {(featured.tags ?? []).slice(0, 3).map(tag => (
                          <Badge key={tag} variant="secondary" className="capitalize" data-testid={`badge-tag-featured-${tag}`}>{tag}</Badge>
                        ))}
                      </div>
                      <h2 className="text-2xl md:text-3xl font-bold mb-3 group-hover:text-primary transition-colors" data-testid="text-featured-title">
                        {featured.title}
                      </h2>
                      <p className="text-muted-foreground mb-5 line-clamp-3 leading-relaxed">{featured.excerpt}</p>
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1.5">
                            <User className="w-3.5 h-3.5" />
                            {featured.authorName}
                          </span>
                          {featured.publishedAt && (
                            <span className="flex items-center gap-1.5">
                              <Calendar className="w-3.5 h-3.5" />
                              {format(new Date(featured.publishedAt), "MMM d, yyyy")}
                            </span>
                          )}
                        </div>
                        <span className="flex items-center gap-1.5 text-primary font-medium text-sm group-hover:gap-2.5 transition-all">
                          Read more <ArrowRight className="w-4 h-4" />
                        </span>
                      </div>
                    </CardContent>
                  </div>
                </Card>
              </Link>
            </div>
          </section>
        )}

        {/* Post grid */}
        <section className="pb-20 px-4">
          <div className="container mx-auto max-w-7xl">
            {(search || activeTag) && (
              <p className="text-sm text-muted-foreground mb-6">
                {filtered.length} post{filtered.length !== 1 ? "s" : ""} found
                {activeTag ? ` for tag "${activeTag}"` : ""}
                {search ? ` matching "${search}"` : ""}
              </p>
            )}

            {isLoading ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => <PostSkeleton key={i} />)}
              </div>
            ) : filtered.length > 0 ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filtered.map((post) => (
                  <Link key={post.id} href={`/blog/${post.slug}`}>
                    <Card
                      className="h-full overflow-hidden group cursor-pointer hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col"
                      data-testid={`blog-card-${post.id}`}
                    >
                      {/* Cover */}
                      <div className="relative h-48 overflow-hidden bg-gradient-to-br from-pink-50 to-rose-100 dark:from-pink-900 dark:to-rose-950">
                        {post.coverImage ? (
                          <img
                            src={post.coverImage}
                            alt={post.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <div className="flex items-center justify-center h-full">
                            <Heart className="w-10 h-10 text-primary/20" />
                          </div>
                        )}
                      </div>

                      <CardContent className="pt-4 pb-5 flex flex-col flex-1">
                        {/* Tags */}
                        {(post.tags ?? []).length > 0 && (
                          <div className="flex flex-wrap gap-1 mb-2">
                            {(post.tags ?? []).slice(0, 2).map(tag => (
                              <Badge key={tag} variant="secondary" className="text-[10px] capitalize px-2 py-0" data-testid={`badge-tag-${post.id}-${tag}`}>
                                {tag}
                              </Badge>
                            ))}
                          </div>
                        )}

                        <h2 className="text-base font-bold mb-2 line-clamp-2 group-hover:text-primary transition-colors" data-testid={`text-title-${post.id}`}>
                          {post.title}
                        </h2>
                        <p className="text-sm text-muted-foreground line-clamp-3 flex-1 leading-relaxed" data-testid={`text-excerpt-${post.id}`}>
                          {post.excerpt}
                        </p>

                        <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground pt-3 border-t border-border">
                          <span className="flex items-center gap-1.5" data-testid={`text-author-${post.id}`}>
                            <User className="w-3.5 h-3.5" />
                            {post.authorName}
                          </span>
                          <span className="flex items-center gap-1 text-primary font-medium">
                            Read <ArrowRight className="w-3 h-3" />
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-20" data-testid="text-no-posts">
                <Heart className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h2 className="text-xl font-semibold mb-2">No posts found</h2>
                <p className="text-muted-foreground mb-6">
                  {search || activeTag ? "Try a different search or tag." : "Check back soon for travel inspiration!"}
                </p>
                {(search || activeTag) && (
                  <Button variant="outline" onClick={() => { setSearch(""); setActiveTag(null); }} data-testid="button-clear-filters">
                    Clear filters
                  </Button>
                )}
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />
      <SurveyChat />
    </div>
  );
}
