import { buttonVariants } from "@/components/ui/button";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface featureProps {
  title: string;
  description: string;
  icon: string;
}

const Home = async () => {
  const features: featureProps[] = [
    {
      title: "comprehensive course",
      description:
        "Access a wide range of carefully curated courses designed by industry experts",
      icon: "📚",
    },
    {
      title: "Interactive Learning",
      description:
        "Engage with interactive content, quizes, and assignments to enhance your learning experience.",
      icon: "🎮",
    },
    {
      title: "Progress Tracking",
      description:
        "Monitor your progress and achievements with detailed analytics and personalized dashboards",
      icon: "📊",
    },
    {
      title: "Community Support",
      description:
        "Join a vibrant community of learners and instructors to collaborate and share knowledge",
      icon: "👤",
    },
  ];

  return (
    <>
      <section className="relative py-20">
        <div className="flex flex-col items-center text-center space-y-8">
          <Badge variant={"outline"} className="p-5 text-[1rem]">
            The future of online learning education
          </Badge>
          <h1 className="text-4xl md:text-6xl font-bold">
            Elevate your Learning Experience
          </h1>
          <p className="max-w-175 text-muted-foreground md:text-xl">
            Discover a new way to learn with our modern, interactive learning
            management system. Access high quality courses anytime, anywhere
          </p>
          <div className="flex flex-col sm:flex-row gap-4 mt-8">
            <Link
              href={"/courses"}
              className={buttonVariants({
                size: "lg",
                variant: "secondary",
                className: "py-5 px-7 text-[1rem] ",
              })}
            >
              Explore Course
            </Link>
            <Link
              href={"/login"}
              className={buttonVariants({
                size: "lg",
                className: "py-5 px-7 text-[1rem]",
              })}
            >
              Sign In
            </Link>
          </div>
        </div>
      </section>
      <section className="grid grid-cols-1 mb-5 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {features.map((feature, index) => (
          <Card key={index} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="text-4xl mb-4">{feature.icon}</div>
              <CardTitle className="text-primary">{feature.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">{feature.description}</p>
            </CardContent>
          </Card>
        ))}
      </section>
    </>
  );
};

export default Home;
