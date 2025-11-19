'use client'
import React, { useEffect, useState } from 'react'
import { ChevronDown, ChevronLeft, ChevronRight, Eye } from 'lucide-react'
import { createTheme, ThemeProvider } from '@mui/material/styles'
import { TableCell, TableFooter, TableRow, Typography } from '@mui/material'
import MUIDataTable, { TableHead } from 'mui-datatables'

type Header = {
  width?: string
  label: string
  name: string
  type: string
}

type Props = {
  headers: Header[]
  data: any[]
}

export const TableDocumentList = ({ headers, data }: Props) => {
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
  }, [])

  const options = {
    // selectableRows: "none" as const,
    rowsPerPage: 10,
    rowsPerPageOptions: [5, 10, 15],
    customFooter: (
      count: number,
      page: number,
      rowsPerPage: number,
      changeRowsPerPage: (rowsPerPage: number) => void,
      changePage: (page: number) => void
    ) => {
      const startIndex = page * rowsPerPage + 1
      const endIndex = Math.min(count, (page + 1) * rowsPerPage)

      return (
        <TableFooter>
          <TableRow>
            <TableCell
              colSpan={headers.length + 1}
              className="!flex items-center justify-between !p-0 bg-gray-5"
            >
              <div className="flex items-center divide-x">
                <Typography className="py-2 px-4">
                  Kết quả mỗi trang:
                  <select
                    value={rowsPerPage}
                    onChange={(e) =>
                      changeRowsPerPage(parseInt(e.target.value))
                    }
                    className="w-10"
                  >
                    {options.rowsPerPageOptions?.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </Typography>
                <Typography className="py-2 px-4">
                  {startIndex} - {endIndex} trong số {count} kết quả
                </Typography>
              </div>
              <div className="flex items-center divide-x-2 divide-gray-20">
                <Typography className="flex items-center gap-1 py-2 px-4">
                  {page + 1} <ChevronDown size={20} />
                  <span>của</span>
                  {Math.ceil(count / rowsPerPage)}
                  <span>trang</span>
                </Typography>

                <Typography className="py-2 px-4 flex items-center">
                  <button
                    onClick={() => changePage(page - 1)}
                    disabled={page === 0}
                  >
                    <ChevronLeft size={20} />
                  </button>
                </Typography>
                <Typography className="py-2 px-4 flex items-center">
                  <button
                    onClick={() => changePage(page + 1)}
                    disabled={page >= Math.ceil(count / rowsPerPage) - 1}
                  >
                    <ChevronRight size={20} />
                  </button>
                </Typography>
              </div>
            </TableCell>
          </TableRow>
        </TableFooter>
      )
    }
  }

  const handleRowClick = (row: any) => {
    // setContentData(row);
  }

  const getMuiTheme = () =>
    createTheme({
      components: {
        MuiTableCell: {
          styleOverrides: {
            head: {
              padding: '10px 24px',
              color: '#19191A',
              fontWeight: 500,
              fontSize: '14px'
            }
          }
        }
      }
    })

  return (
    isClient && (
      <ThemeProvider theme={getMuiTheme()}>
        <MUIDataTable
          title={''}
          data={data}
          columns={[
            {
              label: 'STT',
              name: 'stt',
              options: {
                customBodyRenderLite: (dataIndex: number) => (
                  <TableCell
                    style={{
                      border: 'none',
                      color: '#19191A'
                    }}
                    onClick={() => handleRowClick(data[dataIndex])}
                  >
                    {dataIndex + 1}
                  </TableCell>
                )
              }
            },
            ...headers.map((header) => ({
              label: header.label,
              name: header.name,
              options: {
                setCellProps: () => ({
                  style: {
                    width: header.width || 'fit-content'
                  }
                }),
                customBodyRender: (value: any) =>
                  header.name === 'status' ? (
                    <TableCell
                      style={{
                        background:
                          value === 'Hoàn thành' ? '#53C278' : '#78A7FF',
                        cursor: 'pointer',
                        borderRadius: '100px',
                        padding: '4px 8px',
                        color: 'white',
                        border: 'none'
                      }}
                    >
                      {value}
                    </TableCell>
                  ) : header.name === 'title' && value === 'Bìa' ? (
                    <TableCell
                      style={{
                        backgroundImage: "url('/images/check.svg')",
                        borderRadius: '100px',
                        backgroundRepeat: 'no-repeat',
                        backgroundPosition: 'center',
                        border: 'none',
                        height: '24px',
                        width: '24px'
                      }}
                    />
                  ) : (
                    value
                  )
              }
            }))
          ]}
          options={options}
        />
      </ThemeProvider>
    )
  )
}
