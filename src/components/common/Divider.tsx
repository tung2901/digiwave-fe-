import classNames from 'classnames'

type Props = {
  className?: string
}

export const Divider = ({ className }: Props) => {
  return <div className={classNames('h-[1px] w-full bg-gray-20', className)} />
}
