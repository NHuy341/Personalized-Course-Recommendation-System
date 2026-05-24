import Link from "next/link";

const Logo: React.FC = () => {
  return (
    <Link href="/">
      <div className="py-10 text-xl font-semibold text-white">E-Learning</div>
    </Link>
  );
};

export default Logo;
