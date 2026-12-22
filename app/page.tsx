import Hero from "@/components/Hero";
import Problem from "@/components/Problem";
import BeforeAfter from "@/components/BeforeAfter";
import HowItWorks from "@/components/HowItWorks";
import Outcomes from "@/components/Outcomes";
import Numbers from "@/components/Numbers";
import Quote from "@/components/Quote";
import Erp from "@/components/Erp";
import Questions from "@/components/Questions";
import Closing from "@/components/Closing";

export default function Page() {
  return (
    <main>
      <Hero />
      <Problem />
      <BeforeAfter />
      <HowItWorks />
      <Outcomes />
      <Numbers />
      <Quote />
      <Erp />
      <Questions />
      <Closing />
    </main>
  );
}
