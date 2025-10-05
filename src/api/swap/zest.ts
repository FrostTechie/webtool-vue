import request from '@/utils/request'

export function zestSupply(data: any) {
  return request({
    url: '/zest/supply',
    method: 'post',
    data
  })
}

export function zestWithdraw(data: any) {
  return request({
    url: '/zest/withdraw',
    method: 'get',
    params: data
  })
}

export function zestBorrow(data: any) {
  return request({
    url: '/zest/borrow',
    method: 'post',
    data
  })
}

export function zestRepay(data: any) {
  return request({
    url: '/zest/repay',
    method: 'post',
    data
  })
}
