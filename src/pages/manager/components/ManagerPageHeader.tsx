import type { ReactNode } from "react";

type ManagerPageHeaderProps = {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
};

export default function ManagerPageHeader({ title, subtitle, actions }: ManagerPageHeaderProps) {
  return (
    <div className="m-page-header">
      <div className="m-page-heading">
        <h2 className="m-page-title">{title}</h2>
        {subtitle && <p className="m-page-subtitle">{subtitle}</p>}
      </div>
      {actions && <div className="m-page-actions">{actions}</div>}
    </div>
  );
}
