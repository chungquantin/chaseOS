import { getBlogPosts } from 'app/blog/utils'
import { chapters } from 'app/data/career'
import { BUILT_APPS } from 'app/data/apps'

export const baseUrl = "https://www.chungquantin.com";

export default async function sitemap() {
  let blogs = getBlogPosts().map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: post.metadata.publishedAt,
  }))

  let jobs = chapters.map((c) => ({
    url: `${baseUrl}/jobs/${c.id}`,
    lastModified: new Date().toISOString().split('T')[0],
  }))

  let apps = BUILT_APPS.map((a) => ({
    url: `${baseUrl}/apps/${a.id}`,
    lastModified: new Date().toISOString().split('T')[0],
  }))

  let routes = ["", "/jobs", "/blog", "/projects", "/os"].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date().toISOString().split('T')[0],
  }))

  return [...routes, ...jobs, ...apps, ...blogs]
}
