import request from '@/utils/request'

// 查询报废列表
export function getListAll(query) {
    return request({
        url: '/system/poorTreatment/getList',
        method: 'get',
        params: query
    })
}


// 查询报废汇总
export function scrapSummary(query) {
    return request({
        url: '/system/poorTreatment/scrapSummary',
        method: 'get',
        params: query
    })
}


// 查询修复详情
export function repairDetails(query) {
    return request({
        url: '/system/poorTreatment/repairDetails',
        method: 'get',
        params: query
    })
}

repairSummary

// 查询修复汇总
export function repairSummary(query) {
    return request({
        url: '/system/poorTreatment/repairSummary',
        method: 'get',
        params: query
    })
}