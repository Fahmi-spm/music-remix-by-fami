import ProjectEditorClient from "./ProjectEditorClient";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ProjectEditorClient projectId={id} />;
}