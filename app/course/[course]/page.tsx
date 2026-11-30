import { redirect } from "next/navigation";
export default async function CourseIndex({ params }: { params: Promise<{ course: string }> }) {
  const { course } = await params;
  redirect(`/course/${course}/intro`);
}
