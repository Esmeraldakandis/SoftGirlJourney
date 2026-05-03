import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "wouter";
import { useEffect, useMemo } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { Calendar, User, Heart, ArrowLeft, Clock, Share2, Link2, Twitter, ArrowRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { SurveyChat } from "@/components/SurveyChat";
import type { BlogPost } from "@shared/schema";
import { format } from "date-fns";

function readingTime(text: string): number {
  const words = text.trim().split(/\s+/).length;
  return Math.max(1, Math.ceil(words / 200));
}

function renderMarkdown(content: string) {
  const lines = content.split("\n");
  const elements: JSX.Element[] = [];
  let key = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const k = key++;

    if (line.startsWith("### ")) {
      elements.push(<h3 key={k} className="text-xl font-bold mt-8 mb-3">{line.slice(4)}</h3>);
    } else if (line.startsWith("## ")) {
      elements.push(<h2 key={k} className="text-2xl font-bold mt-10 mb-4">{line.slice(3)}</h2>);
    } else if (line.startsWith("# ")) {
      elements.push(<h1 key={k} className="text-3xl font-bold mt-10 mb-4">{line.slice(2)}</h1>);
    } else if (line.startsWith("- ") || line.startsWith("* ")) {
      const listItems: JSX.Element[] = [];
      while (i < lines.length && (lines[i].startsWith("- ") || lines[i].startsWith("* "))) {
        listItems.push(<li key={i}>{formatInline(lines[i].slice(2))}</li>);
        i++;
      }
      i--;
      elements.push(<ul key={k} className="list-disc list-inside space-y-1.5 my-4 text-muted-foreground">{listItems}</ul>);
    } else if (/^\d+\.\s/.test(line)) {
      const listItems: JSX.Element[] = [];
      while (i < lines.length && /^\d+\.\s/.test(lines[i])) {
        const text = lines[i].replace(/^\d+\.\s/, "");
        listItems.push(<li key={i}>{formatInline(text)}</li>);
        i++;
      }
      i--;
      elements.push(<ol key={k} className="list-decimal list-inside space-y-1.5 my-4 text-muted-foreground">{listItems}</ol>);
    } else if (line.trim() === "") {
      elements.push(<div key={k} className="h-2" />);
    } else {
      elements.push(<p key={k} className="leading-relaxed text-muted-foreground">{formatInline(line)}</p>);
    }
  }
  return elements;
}

function formatInline(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={i} className="font-semibold text-foreground">{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("*") && part.endsWith("*")) {
      return <em key={i}>{part.slice(1, -1)}</em>;
    }
    return part;
  });
}

function PostSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-16">
        <Skeleton className="h-72 w-full" />
        <div className="container mx-auto px-4 max-w-3xl py-10 space-y-4">
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-5 w-1/2" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>();
  const { toast } = useToast();

  const { data: post, isLoading, error } = useQuery<BlogPost>({
    queryKey: ["/api/blog/posts/slug", slug],
    enabled: !!slug,
  });

  const { data: allPosts = [] } = useQuery<BlogPost[]>({
    queryKey: ["/api/blog/posts"],
  });

  const related = useMemo(() => {
    if (!post) return [];
    return allPosts
      .filter(p => p.id !== post.id && p.status === "published")
      .filter(p => (p.tags ?? []).some(t => (post.tags ?? []).includes(t)))
      .slice(0, 3);
  }, [post, allPosts]);

  const mins = useMemo(() => post ? readingTime(post.content) : 0, [post]);

  useEffect(() => {
    if (post) {
      document.title = `${post.title} | Soft Girl Travels Blog`;
      let meta = document.querySelector('meta[name="description"]');
      if (!meta) { meta = document.createElement("meta"); (meta as HTMLMetaElement).name = "description"; document.head.appendChild(meta); }
      meta.setAttribute("content", post.excerpt || `Read "${post.title}" on the Soft Girl Travels blog.`);
    }
  }, [post]);

  const handleShare = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      toast({ title: "Link copied!", description: "Share it with a friend." });
    } catch {
      toast({ title: "Share this post", description: url });
    }
  };

  const handleTwitterShare = () => {
    if (!post) return;
    const url = encodeURIComponent(window.location.href);
    const text = encodeURIComponent(`"${post.title}" — via @SoftGirlTravels`);
    window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, "_blank");
  };

  if (isLoading) return <PostSkeleton />;

  if (error || !post) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="pt-16 container mx-auto px-4 py-20 text-center max-w-lg">
          <Heart className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
          <h1 className="text-2xl font-bold mb-4">Post Not Found</h1>
          <p className="text-muted-foreground mb-6">We couldn't find the blog post you're looking for.</p>
          <Link href="/blog">
            <Button data-testid="button-back-to-blog">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Blog
            </Button>
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-16">

        {/* Hero image */}
        {post.coverImage && (
          <div className="relative h-72 md:h-[420px] overflow-hidden">
            <img
              src={post.coverImage}
              alt={post.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/30 to-transparent" />
          </div>
        )}

        {/* Content container */}
        <div className="container mx-auto px-4 max-w-3xl">

          {/* Back button */}
          <div className={`${post.coverImage ? "-mt-16 relative z-10" : "pt-10"} mb-6`}>
            <Link href="/blog">
              <Button variant="outline" size="sm" className="bg-background/80 backdrop-blur-sm" data-testid="button-back-to-blog">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Blog
              </Button>
            </Link>
          </div>

          <article>
            {/* Tags */}
            {(post.tags ?? []).length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {(post.tags ?? []).map(tag => (
                  <Badge key={tag} variant="secondary" className="capitalize" data-testid={`badge-tag-${tag}`}>{tag}</Badge>
                ))}
              </div>
            )}

            {/* Title */}
            <h1 className="text-3xl md:text-4xl font-bold mb-4 leading-tight" data-testid="blog-post-title">
              {post.title}
            </h1>

            {/* Excerpt */}
            <p className="text-lg text-muted-foreground mb-6 leading-relaxed">{post.excerpt}</p>

            {/* Meta row */}
            <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-border mb-8">
              <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5" data-testid="text-author">
                  <User className="h-4 w-4" />
                  {post.authorName}
                </span>
                {post.publishedAt && (
                  <span className="flex items-center gap-1.5" data-testid="text-published-date">
                    <Calendar className="h-4 w-4" />
                    {format(new Date(post.publishedAt), "MMMM d, yyyy")}
                  </span>
                )}
                <span className="flex items-center gap-1.5" data-testid="text-reading-time">
                  <Clock className="h-4 w-4" />
                  {mins} min read
                </span>
              </div>

              {/* Share buttons */}
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={handleShare} data-testid="button-share-copy">
                  <Link2 className="h-4 w-4 mr-1.5" />
                  Copy link
                </Button>
                <Button variant="outline" size="sm" onClick={handleTwitterShare} data-testid="button-share-twitter">
                  <Twitter className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Rendered content */}
            <div className="space-y-4 text-base" data-testid="blog-post-content">
              {renderMarkdown(post.content)}
            </div>
          </article>

          {/* CTA */}
          <div className="mt-16 pt-10 border-t border-border">
            <div className="bg-gradient-to-br from-pink-50 to-rose-50 dark:from-pink-950/20 dark:to-rose-950/10 rounded-2xl p-8 text-center">
              <Heart className="h-8 w-8 mx-auto text-primary fill-primary mb-4" />
              <h2 className="text-xl font-bold mb-2">Ready to make it real?</h2>
              <p className="text-muted-foreground mb-6 max-w-sm mx-auto">
                Let Esmeralda and the Soft Girl Travels team build your perfect custom itinerary.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link href="/#tours">
                  <Button data-testid="button-explore-tours">Explore Our Tours</Button>
                </Link>
                <Link href="/contact">
                  <Button variant="outline" data-testid="button-contact-us">Plan a Custom Trip</Button>
                </Link>
              </div>
            </div>
          </div>

          {/* Related posts */}
          {related.length > 0 && (
            <div className="mt-16 mb-20">
              <h2 className="text-xl font-bold mb-6">You might also love</h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {related.map(rp => (
                  <Link key={rp.id} href={`/blog/${rp.slug}`}>
                    <Card className="group h-full overflow-hidden hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer" data-testid={`card-related-${rp.id}`}>
                      {rp.coverImage && (
                        <div className="h-36 overflow-hidden">
                          <img src={rp.coverImage} alt={rp.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-400" />
                        </div>
                      )}
                      <CardContent className="pt-4 pb-5">
                        <p className="text-sm font-semibold line-clamp-2 group-hover:text-primary transition-colors mb-1">{rp.title}</p>
                        <p className="text-xs text-muted-foreground line-clamp-2">{rp.excerpt}</p>
                        <span className="inline-flex items-center gap-1 text-xs text-primary mt-2 font-medium">
                          Read <ArrowRight className="w-3 h-3" />
                        </span>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {related.length === 0 && <div className="mb-20" />}
        </div>
      </main>
      <Footer />
      <SurveyChat />
    </div>
  );
}
