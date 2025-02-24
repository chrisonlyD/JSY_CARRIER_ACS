import request from '@/utils/request'

// 查询标签库位绑定列表
export function listHistory(query) {
    return request({
        url: '/system/label/history/list',
        method: 'get',
        params: query
    })
}

// 查询标签库位绑定详细
export function getHistory(id) {
    return request({
        url: '/system/label/history/' + id,
        method: 'get'
    })
}

// 新增标签库位绑定
export function addHistory(data) {
    return request({
        url: '/system/label/history',
        method: 'post',
        data: data
    })
}

// 修改标签库位绑定
export function updateHistory(data) {
    return request({
        url: '/system/label/history',
        method: 'put',
        data: data
    })
}

// 删除标签库位绑定
export function delHistory(data) {
    return request({
        url: '/system/label/history/deleteByIds',
        method: 'delete',
        data: {ids: data}
    })
}
//获取标签编号
export function getLabelHistoryLotNo(query) {
  return request({
    url: '/system/label/history/getLabelHistoryLotNo',
    method: 'get',
    params: query
  })
}
// 查询标签库位绑定列表
export function sumHgAndDh(materialCode) {
    return request({
        url: '/system/label/history/sumHgAndDh/'+materialCode,
        method: 'get',
    })
}
