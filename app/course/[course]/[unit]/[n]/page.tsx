import { notFound } from "next/navigation";
import CourseFrame from "../../../CourseFrame";
import { getCourse, sectionKey } from "@/lib/courses";

export default async function SectionPage({ params }: { params: Promise<{ course: string; unit: string; n: string }> }) {
  const { course: key, unit, n } = await params;
  const course = getCourse(key);
  const u = course?.content.units[unit];
  const idx = Number(n);
  const sec = u?.sections[idx - 1];
  if (!course || !u || !sec) notFound();
  return (
    <CourseFrame
      course={course}
      href={`/course/${key}/${unit}/${n}`}
      crumbs={[`單元 ${unit}｜${u.title}`, sec.title]}
      title={sec.title}
      markItem={sectionKey(key, Number(unit), idx)}
    >
      <div className="prose" dangerouslySetInnerHTML={{ __html: sec.html }} />
    </CourseFrame>
  );
}
