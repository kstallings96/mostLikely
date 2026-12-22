import type { Metadata } from "next";
import Demo from "@/components/demo/Demo";

export const metadata: Metadata = {
  title: "Next Word: how AI writes",
  description: "A 10-minute teacher demo of how AI writes prose and code.",
};

export default function DemoPage() {
  return <Demo />;
}
