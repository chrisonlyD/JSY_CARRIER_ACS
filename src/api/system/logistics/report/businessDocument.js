import request from '@/utils/request'

// 业务凭证汇总
export function getListAll(query) {
    return request({
        url: '/system/businessDocument/getListAll',
        method: 'get',
        params: query
    })
}


// 业务凭证汇总
export function getParticularsByCodeAll(query) {
    return request({
        url: '/system/businessDocument/getParticularsByCodeAll',
        method: 'get',
        params: query
    })
}
