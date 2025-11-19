'use client'
import MenuLayout from '@/components/layout/MenuLayout'
import { PageContent } from '@/components/layout/PageContent'
import React from 'react'

const TestPage = () => {
  return (
    <MenuLayout>
      <PageContent title={'Test'}>
        <div>Test</div>
      </PageContent>
    </MenuLayout>
  )
}

export default TestPage
