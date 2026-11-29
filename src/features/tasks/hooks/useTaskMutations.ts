import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'

import { taskKeys } from 'src/features/tasks/api/keys'
import { createTask, deleteTask, updateTask } from 'src/features/tasks/api/tasksApi'
import type {
  TaskInput,
  TaskStatus,
  TaskUpdateInput,
} from 'src/features/tasks/types'

export function useCreateTask() {
  const queryClient = useQueryClient()
  const { t } = useTranslation('tasks')

  return useMutation({
    mutationFn: (input: TaskInput) => createTask(input),
    onSuccess() {
      void queryClient.invalidateQueries({ queryKey: taskKeys.all })
      toast.success(t('createSuccess'))
    },
  })
}

export function useUpdateTask(taskId: string) {
  const queryClient = useQueryClient()
  const { t } = useTranslation('tasks')

  return useMutation({
    mutationFn: (input: TaskUpdateInput) => updateTask(taskId, input),
    onSuccess(response) {
      if (response.data) {
        queryClient.setQueryData(taskKeys.detail(taskId), response.data)
      }
      void queryClient.invalidateQueries({ queryKey: taskKeys.all })
      toast.success(t('updateSuccess'))
    },
  })
}

export function useChangeTaskStatus(taskId: string) {
  const queryClient = useQueryClient()
  const { t } = useTranslation('tasks')

  return useMutation({
    mutationFn: (status: TaskStatus) => updateTask(taskId, { status }),
    onSuccess(response) {
      if (response.data) {
        queryClient.setQueryData(taskKeys.detail(taskId), response.data)
      }
      void queryClient.invalidateQueries({ queryKey: taskKeys.all })
      toast.success(t('statusSuccess'))
    },
  })
}

export function useDeleteTask(taskId: string) {
  const queryClient = useQueryClient()
  const { t } = useTranslation('tasks')

  return useMutation({
    mutationFn: () => deleteTask(taskId),
    onSuccess() {
      void queryClient.invalidateQueries({ queryKey: taskKeys.all })
      toast.success(t('deleteSuccess'))
    },
  })
}
