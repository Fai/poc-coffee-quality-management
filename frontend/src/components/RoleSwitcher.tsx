import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import clsx from 'clsx';
import { ROLES, type RoleId } from '../roles';

interface RoleSwitcherProps {
  activeRole: RoleId;
  className?: string;
}

/** Farm / Roast / Brew / Chain. Choosing a role opens that role's first page. */
export default function RoleSwitcher({ activeRole, className }: RoleSwitcherProps) {
  const { t } = useTranslation();
  return (
    <nav aria-label={t('roles.switch')} className={clsx('flex rounded-full bg-white p-1 shadow-sm', className)}>
      {ROLES.map(({ id, label, icon: Icon, nav }) => {
        const active = id === activeRole;
        return (
          <Link
            key={id}
            to={nav[0].path}
            data-role={id}
            aria-current={active ? 'true' : undefined}
            className={clsx(
              'flex flex-1 items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition-colors md:flex-none md:px-4',
              active ? 'bg-accent text-white' : 'text-coffee-700 hover:bg-coffee-50',
            )}
          >
            <Icon size={16} aria-hidden="true" />
            <span>{t(label)}</span>
          </Link>
        );
      })}
    </nav>
  );
}
