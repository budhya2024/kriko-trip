import { Suspense } from 'react'
import { Footer, Header, PageHeader } from '@/components/shared'
import { BlogListClient } from '@/components/blogs'
import { getAllBlogs, getBlogCategories } from '@/lib/api/server/blogs'

export const metadata = {
  title: 'Travel Inspirations & Holiday Guides | KrikoTrip Blog',
  description:
    'A curated collection of destination guides, authentic travel stories, and expert holiday planning tips across India and exotic islands.',
}

export default async function BlogListPage() {
  const [posts, categories] = await Promise.all([
    getAllBlogs(),
    getBlogCategories(),
  ])

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col font-sans">
      <Header />

      <main className="flex-1">
        <PageHeader
          title="Travel Inspirations"
          subtitle="A curated collection of destination guides, authentic travel stories, and expert holiday planning tips."
          breadcrumb="Blogs"
          bgImage="https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=2000&q=80"
        />

        <Suspense fallback={null}>
          <BlogListClient initialPosts={posts} categories={categories} />
        </Suspense>
      </main>

      <Footer />
    </div>
  )
}
