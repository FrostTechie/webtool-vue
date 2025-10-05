import request from '@/utils/request'

export function submitTransaction(data: any) {
  return request({
    url: '/bot/submit',
    method: 'post',
    data
  })
}
