'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronRight, Home } from 'lucide-react';

interface BreadcrumbItem {
  label: string;
  href?: string;
}

export default function Breadcrumbs() {
  const pathname = usePathname();

  const getBreadcrumbs = (): BreadcrumbItem[] => {
    const paths = pathname.split('/').filter(Boolean);
    
    if (paths.length === 0) {
      return [{ label: 'Accueil' }];
    }

    const breadcrumbs: BreadcrumbItem[] = [
      { label: 'Accueil', href: '/' }
    ];

    const pathMap: Record<string, string> = {
      'students': 'Étudiants',
      'sessions': 'Sessions',
      'create-session': 'Créer une Séance',
      'setup': 'Configuration',
    };

    let currentPath = '';
    paths.forEach((path, index) => {
      currentPath += `/${path}`;
      
      // Check if it's a number (likely an ID)
      if (!isNaN(Number(path))) {
        breadcrumbs.push({
          label: `Détails`,
          href: index === paths.length - 1 ? undefined : currentPath
        });
      } else {
        breadcrumbs.push({
          label: pathMap[path] || path.charAt(0).toUpperCase() + path.slice(1),
          href: index === paths.length - 1 ? undefined : currentPath
        });
      }
    });

    return breadcrumbs;
  };

  const breadcrumbs = getBreadcrumbs();

  return (
    <nav className="flex items-center space-x-2 text-sm">
      {breadcrumbs.map((breadcrumb, index) => (
        <div key={index} className="flex items-center">
          {index > 0 && (
            <ChevronRight size={16} className="mx-2 text-gray-400 dark:text-gray-600" />
          )}
          {breadcrumb.href ? (
            <Link
              href={breadcrumb.href}
              className="flex items-center gap-1.5 text-gray-600 dark:text-gray-400 hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors"
            >
              {index === 0 && <Home size={16} />}
              <span>{breadcrumb.label}</span>
            </Link>
          ) : (
            <span className="flex items-center gap-1.5 text-gray-900 dark:text-white font-medium">
              {index === 0 && <Home size={16} />}
              <span>{breadcrumb.label}</span>
            </span>
          )}
        </div>
      ))}
    </nav>
  );
}
