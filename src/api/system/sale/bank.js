import request from '@/utils/request'

// 查询【请填写功能名称】列表
export function listBank(query) {
    return request({
        url: '/system/sale/bankOrder/list',
        method: 'get',
        params: query
    })
}

export function exportBank(data) {
    return request({
        url: '/system/sale/bankOrder/export',
        method: 'post',
        data: data
    })
}
