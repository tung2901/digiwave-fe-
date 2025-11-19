import { FolderStatus, Path, TempPath } from '@/types/folder'
import { StoreUnit } from '@/types/storeUnit'

export const getAllPathFromFiles = (files: File[]): string[] => {
  let paths: string[] = []
  for (let i = 0; i < files.length; i++) {
    const file = files[i]
    if (!file) continue
    const path = file.webkitRelativePath
    if (path) {
      const possiblePaths = getAllPaths(path)
      paths = paths.concat(possiblePaths)
    }
  }

  return getUniquePaths(paths)
}

export const getDirectoryPath = (filePath: string): string => {
  if (!filePath || filePath === '') {
    return ''
  }
  // Find the last index of the '/' character
  const lastIndex = filePath.lastIndexOf('/')

  // Extract the substring from the start of the string up to (but not including) the last '/'
  const directoryPath = filePath.substring(0, lastIndex)

  return directoryPath
}

export const changeLastSegment = (path: string, newName: string): string => {
  // Ensure the path is trimmed of any leading/trailing whitespace
  const trimmedPath = path.trim()

  // Split the path into segments
  const segments = trimmedPath.split('/')

  // Replace the last segment with the new name
  segments[segments.length - 1] = newName

  // Join the segments back into a path
  return segments.join('/')
}

export const getAllPaths = (path: string) => {
  const splitBy = path.includes('\\') ? '\\' : '/'
  const parts = path.split(splitBy)
  const result = []
  let currentPath = ''

  for (let i = 0; i < parts.length; i++) {
    const part = parts[i].trim() // Trim whitespace around the part

    if (part !== '') {
      currentPath += (currentPath === '' ? '' : splitBy) + part

      // Check if the current part has an extension (indicating it's a file)
      if (!part.includes('.')) {
        result.push(currentPath) // Only add to result if it's a folder
      }
    }
  }

  return result
}

export const getUniquePaths = (paths: string[]) => {
  const uniquePaths = Array.from(new Set(paths))
  return uniquePaths
}

export const buildTreeFromFolder = (paths: string[]): TempPath => {
  if (paths.length === 0) {
    throw new Error('Input paths array cannot be empty')
  }

  const rootFolderName = paths[0].split('/')[0]
  const tree: TempPath = {
    name: rootFolderName,
    path: rootFolderName,
    children: []
  }

  paths.forEach((path) => {
    const pathParts = path.split('/')
    let currentNode = tree
    currentNode.isActionsAllowed = true
    currentNode.isFolder = true

    for (let i = 1; i < pathParts.length; i++) {
      const part = pathParts[i]

      if (!currentNode.children) {
        currentNode.children = []
      }

      let childNode = (currentNode.children as TempPath[]).find(
        (node) => node.name === part
      )
      if (!childNode) {
        childNode = {
          name: part,
          path: `${currentNode.path}/${part}`,
          isActionsAllowed: true,
          isFolder: true,
          children: []
        } as TempPath
        currentNode.children.push(childNode as StoreUnit)
      }

      currentNode = childNode
    }
  })

  return tree
}

export const getFoldersInPath = (pathString: string): string[] => {
  // Split the path string by '/'
  const folders = pathString.split('/')

  // Filter out any empty strings (e.g., caused by leading or consecutive '/' characters)
  const filteredFolders = folders.filter((folder) => folder.trim() !== '')

  return filteredFolders
}

export const findParentById = (
  root: StoreUnit | null,
  id: number
): StoreUnit | null => {
  if (!root) {
    return null
  }

  // Check if the current node's children contain the target id
  if (root.children) {
    for (const child of root.children) {
      if (child.id === id) {
        return root // Return the parent node if child id matches
      }
    }

    // Recursively search through children nodes
    for (const child of root.children) {
      const foundParent = findParentById(child, id)
      if (foundParent) {
        return foundParent // Return the parent node if found in child subtree
      }
    }
  }

  // If not found in current node or its children, return null
  return null
}

export const findNodeById = (
  root: StoreUnit | null,
  id: number
): StoreUnit | null => {
  if (!root) {
    return null
  }

  // Check if the current node is the target
  if (root.id === id) {
    return root
  }

  // If the node has children, search through them
  if (root.children) {
    for (const child of root.children) {
      const foundNode = findNodeById(child, id)
      if (foundNode) {
        return foundNode // Return the node if found in a subtree
      }
    }
  }

  // If the target is not found in this subtree, return null
  return null
}

export const getAllObjectsInPath = (
  tree: StoreUnit,
  id: number
): StoreUnit[] | null => {
  // Define a helper function to recursively search for the path
  const findPath = (
    node: StoreUnit,
    target: number,
    path: StoreUnit[] = []
  ): StoreUnit[] | null => {
    // Correctly add the current node to the path
    path.push(node)

    // Check if the current node is the target
    if (node.id === target) {
      return path // Return the path including the current node
    }

    // If the node has children, search through them
    if (node.children && node.children.length > 0) {
      for (const child of node.children) {
        // Use slice to pass a copy of the path
        const result = findPath(child, target, path.slice())
        if (result) return result // If the target is found in a subtree, return the path
      }
    }

    // If the target is not found in this subtree, return null
    return null
  }

  // Start the search from the root
  return findPath(tree, id)
}

export const folderStatusToColor = (status?: string): string => {
  let color = '#9DA9F6'
  switch (status) {
    //Warning
    case FolderStatus.WARNING:
      color = '#BEC16D'
      break
    case FolderStatus.SUCCESS:
      color = '#53C278'
      break
    // case VerificationStatus.FAILE_VERIFICATION:
    case FolderStatus.ERROR:
      color = '#FF5759'
      break
    case FolderStatus.NORMAL:
    default:
      color = '#9DA9F6'
      break
  }
  return color
}

export function replaceFolderNodeById(
  tree: StoreUnit,
  id: number,
  newFolder: Partial<StoreUnit> // Use Partial to allow partial updates
): StoreUnit {
  // Recursive helper function to find and replace the folder by ID
  function replaceNode(node: StoreUnit): StoreUnit {
    if (node.id === id) {
      // Merge existing node with the new folder data
      return {
        ...node,
        ...newFolder,
        children: newFolder.children ?? node.children ?? [] // Preserve existing children if not provided
      }
    }

    // Only proceed if the node has children
    if (node.children) {
      return {
        ...node, // Keep the current node unchanged
        children: node.children.map((child) => replaceNode(child)) // Recursively replace in children
      }
    }

    return node // Return node unchanged if no children or no match
  }

  // Return the updated tree without mutating the original
  return replaceNode(tree)
}

export const getUniqueAvailablePaths = (paths: string[]): string[] => {
  const uniquePaths = new Set<string>()

  paths.forEach((path) => {
    const splitBy = path.includes('\\') ? '\\' : '/'
    const splitPath = path.split(splitBy)
    let currentPath = ''

    splitPath.forEach((part, index) => {
      currentPath = index === 0 ? part : `${currentPath}${splitBy}${part}`
      uniquePaths.add(currentPath)
    })
  })

  return Array.from(uniquePaths)
}
