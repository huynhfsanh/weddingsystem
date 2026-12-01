import mascot from "@/assets/green-wedding-chatbot.gif";

interface RobotMascotProps {
  size?: "sm" | "md" | "lg" | "floating";
  active?: boolean;
  className?: string;
}

const sizes = {
  sm: "h-8 w-8",
  md: "h-11 w-11",
  lg: "h-20 w-20",
  floating: "h-24 w-24 sm:h-28 sm:w-28",
};

export const RobotMascot = ({ size = "md", active = false, className = "" }: RobotMascotProps) => (
  <span role="img" aria-label="Robot tư vấn AI Green Wedding" className={`robot-mascot ${active ? "robot-mascot--active" : ""} ${sizes[size]} ${className}`}>
    <img src={mascot} alt="Robot tư vấn AI Green Wedding" draggable={false} />
  </span>
);
