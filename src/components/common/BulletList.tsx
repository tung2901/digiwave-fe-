import React from 'react'

interface Props {
  items: string[]
}

const BulletList: React.FC<Props> = ({ items }) => {
  return (
    <ul>
      {items.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>
  )
}

export default BulletList
