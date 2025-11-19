import classNames from 'classnames'

type Props = {
  className?: string
}

export const VerticalDivider = ({ className }: Props) => {
  return <div className={classNames('border-l border-gray-20', className)} />
}
