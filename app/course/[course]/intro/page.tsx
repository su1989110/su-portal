import { notFound } from "next/navigation";
import CourseFrame from "../../CourseFrame";
import { getCourse } from "@/lib/courses";

export default async function IntroPage({ params }: { params: Promise<{ course: string }> }) {
  const { course: key } = await params;
  const course = getCourse(key);
  if (!course?.content.intro) notFound();
  return (
    <CourseFrame course={course} href={`/course/${key}/intro`} crumbs={["課程介紹"]} title={`${course.title}｜課程介紹`} markItem={`${key}/intro`}>
      <div className="prose" dangerouslySetInnerHTML={{ __html: course.content.intro.html }} />
    </CourseFrame>
  );
}
