import request from '@/utils/request'

// 查询不良品修复列表
export function listHistory(query) {
    return request({
        url: '/system/repair/history/list',
        method: 'get',
        params: query
    })
}



// 新增不良品修复
export function addHistory(data) {
    return request({
        url: '/system/repair/history',
        method: 'post',
        data: data
    })
}
