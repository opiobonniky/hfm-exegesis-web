/**
 * AuthForgotPasswordLink — "Forgot password?" link for Auth form pages.
 */
import { Link } from "react-router-dom";

interface Props {
  label: string;
}

export function AuthForgotPasswordLink({ label }: Props) {
  return (
    <div className="flex justify-end">
      <Link to="/forgot-password" className="inline-flex min-h-10 items-center text-sm font-medium text-primary hover:underline">
        {label}
      </Link>
    </div>
  );
}
