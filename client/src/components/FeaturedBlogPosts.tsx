import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Calendar, ArrowRight, Heart, BookOpen } from "lucide-react";
import { Link } from "wouter";
import { format } from "date-fns";
import type { BlogPost } from "@shared/schema";

function PostSkeleton() {
  return (
    <Card className="overflow-hidden">
      <Skeleton className="h-48 w-full" />
      <CardContent className="pt-4 space-y-3">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-8 w-28" />
      </CardContent>
    </Card>
  );
}

export function FeaturedBlogPosts() {
  const { data: posts, isLoading } = useQuery<BlogPost[]>({
    queryKey: ["/api/blog/posts"],
  });

  const published = posts?.filter(p => p.status === "published").slice(0, 4) ?? [];

  if (!isLoading && published.length === 0) return null;

  return (
    <section className="py-20 bg-background" id="blog-preview">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-10">
          <div>
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-1.5 rounded-full text-sm font-semibold mb-3">
              <BookOpen className="w-4 h-4" />
              Travel Inspo
            </div>
            <h2 className="text-3xl md:text-4xl font-bold">From the Blog</h2>
            <p className="text-muted-foreground mt-1">Tips, stories, and destination guides for dreamers</p>
          </div>
          <Link href="/blog">
            <Button variant="outline" className="shrink-0" data-testid="button-view-all-posts">
              View All Posts
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {isLoading
            ? [...Array(4)].map((_, i) => <PostSkeleton key={i} />)
            : published.map((post, i) => (
              <Link key={post.id} href={`/blog/${post.slug}`}>
                <Card
                  className="overflow-hidden group cursor-pointer h-full flex flex-col hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
                  data-testid={`card-blog-post-${post.id}`}
                >
                  {/* Cover image */}
                  <div className="relative h-48 overflow-hidden bg-gradient-to-br from-pink-100 to-rose-200 dark:from-pink-900 dark:to-rose-950">
                    {(post as any).image || (post as any).coverImage ? (
                      <img
                        src={(post as any).image || (post as any).coverImage}
                        alt={post.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <Heart className="w-12 h-12 text-primary/30" />
                      </div>
                    )}
                    {/* Category badge */}
                    {(post as any).category && (
                      <div className="absolute top-3 left-3">
                        <Badge className="bg-white/90 text-foreground text-xs capitalize" data-testid={`badge-category-${post.id}`}>
                          {(post as any).category}
                        </Badge>
                      </div>
                    )}
                  </div>

                  <CardContent className="pt-4 pb-5 flex flex-col flex-1">
                    {/* Date */}
                    {post.publishedAt && (
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-2" data-testid={`text-date-${post.id}`}>
                        <Calendar className="w-3 h-3" />
                        {format(new Date(post.publishedAt), "MMM d, yyyy")}
                      </div>
                    )}

                    {/* Title */}
                    <h3 className="font-bold text-base leading-snug mb-2 group-hover:text-primary transition-colors line-clamp-2" data-testid={`text-title-${post.id}`}>
                      {post.title}
                    </h3>

                    {/* Excerpt */}
                    <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3 flex-1" data-testid={`text-excerpt-${post.id}`}>
                      {post.excerpt}
                    </p>

                    <div className="mt-4 flex items-center gap-1.5 text-primary text-sm font-medium group-hover:gap-2.5 transition-all">
                      Read more <ArrowRight className="w-4 h-4" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
        </div>
      </div>
    </section>
  );
}
