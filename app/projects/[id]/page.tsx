import { ProjectDetailClient } from '@/components/projects/ProjectDetailClient'

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <ProjectDetailClient assignmentId={id} />
}
