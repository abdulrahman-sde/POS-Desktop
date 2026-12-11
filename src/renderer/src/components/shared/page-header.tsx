type PageHeaderProps = {
  title: string
  description?: string
  titleAction?: React.ReactNode // a small button beside the title, for changing the thing itself (Edit)
  actions?: React.ReactNode
}

export function PageHeader({
  title,
  description,
  titleAction,
  actions
}: PageHeaderProps): React.JSX.Element {
  return (
    <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-xl">{title}</h1>
          {titleAction}
        </div>
        {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </div>
  )
}
