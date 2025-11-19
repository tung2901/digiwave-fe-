type Crumb = {
  title: string
  onClick: () => Promise<void>
}

type BreadcrumbProps = {
  crumbs: Crumb[]
}

export const Breadcrumb: React.FC<BreadcrumbProps> = ({ crumbs }) => {
  return (
    <div className="text-blue-50 text-sm breadcrumbs">
      <ul className="list-none p-0 inline-flex">
        {crumbs.map((crumb, index) => (
          <li key={index} className="flex items-center">
            <div
              onClick={crumb.onClick}
              className="hover:underline cursor-pointer"
            >
              {crumb.title}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
