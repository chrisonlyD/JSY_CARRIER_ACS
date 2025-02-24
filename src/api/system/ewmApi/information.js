import request from '@/utils/request'

// 查询送货单接口列表
export function listInformation(query) {
    return request({
        url: '/system/srm/information/list',
        method: 'get',
        params: query
    })
}

// 查询送货单接口详细
export function getInformation(deliveryNo) {
    return request({
        url: '/system/srm/information/' + deliveryNo,
        method: 'get'
    })
}


