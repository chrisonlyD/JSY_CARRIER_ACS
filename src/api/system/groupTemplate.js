import request from '@/utils/request'
// 获取所有模板信息
export function selectAllByTemplateCode(query) {
    return request({
        url: '/system/sys/tbGroupTemplate/selectAllByTemplateCode',
        method: 'get',
        params: query
    })
}

// 添加物料新模块
export function addTbGroupTemplate(data) {
    return request({
        url: '/system/sys/tbGroupTemplate/addTbGroupTemplate',
        method: 'post',
        data: data
    })
}

// 删除所有模板信息
export function deleteTbGroupTemplate(id) {
    return request({
        url: '/system/sys/tbGroupTemplate/deleteTbGroupTemplate/'+id,
        method: 'get'
    })
}

// 修改模板信息回显数据
export function selectById(id) {
    return request({
        url: '/system/sys/tbGroupTemplate/selectById/'+id,
        method: 'get'
    })
}

// 修改模板信息
export function updateTbGroupTemplate(data) {
    return request({
        url: '/system/sys/tbGroupTemplate/updateTbGroupTemplate',
        method: 'post',
        data: data
    })
}


// 修改物料信息回显给采购订单申请一系列
export function selectMaterialTemplate(data) {
    return request({
        url: '/system/sys/tbGroupTemplate/selectMaterialTemplate',
        method: 'post',
        data: data
    })
}


// 修改物料信息回显给采购订单申请一系列2
export function selectMaterialTemplateAndCustomerCode(data) {
    return request({
        url: '/system/sys/tbGroupTemplate/selectMaterialTemplateAndCustomerCode',
        method: 'post',
        data: data
    })
}
// SRM采购订单接口生成销售订单模块
export function getGgroupTemplate(query) {
    return request({
        url: '/system/sys/tbGroupTemplate/getGgroupTemplate/' + query,
        method: 'get',
    })
}


