import request from '@/utils/request'

export const getAbtBtcDiff = (params: any) =>
  request({
    url: '/alex/abtcbtcdiff',
    method: 'get',
    params
  })
export const getDtdhdiff = (params: any) =>
  request({
    url: '/alex/dtdhdiff',
    method: 'get',
    params
  })
export const calcsumdc = (params: any) =>
  request({
    url: '/calc/sumdc',
    method: 'get',
    params
  })

export const getWebSocketDataStream = () => {
  return new WebSocket('ws://192.168.1.4:11000/logs');
}
export const xykAutoSell = (data: any) =>
  request({
    url: '/dex/xykautosell',
    method: 'post',
    data
  })
export const xykAutoBuy = (data: any) =>
  request({
    url: '/dex/xykautobuy',
    method: 'post',
    data
  })
export const xykfetachdx = (data: any) =>
  request({
    url: '/dex/xykfetchdx',
    method: 'post',
    data
  })

export const xykfetachdy = (data: any) =>
  request({
    url: '/dex/xykfetchdy',
    method: 'post',
    data
  })

export const createCexOrder = (data: any) =>
  request({
    url: '/dex/createcexorder',
    method: 'post',
    data
  })
export const checkTxStatusApi = (txid: string) =>
  request({
    url: '/dex/checktxstatus',
    method: 'get',
    params: { txid }
  })
// export const updateApi = (id: number, data: any) =>
//   request({
//     url: `/api/update/${id}`,
//     method: 'patch',
//     data
//   })
//
// export const batchDeleteApi = (ids: string) =>
//   request({
//     url: '/api/delete/batch',
//     method: 'delete',
//     params: {
//       ids
//     }
//   })
//
// export const findApiGroupByCategoryByRoleId = (id: number) =>
//   request({
//     url: `/api/all/category/${id}`,
//     method: 'get'
//   })
//
// export const updateApiByRoleId = (id: number, data: any) =>
//   request({
//     url: `/api/role/update/${id}`,
//     method: 'patch',
//     data
//   })
//
// export const getDefiMonitorData = () =>
//   request({
//     url: '/swap/monitor',
//     method: 'get'
//   })
