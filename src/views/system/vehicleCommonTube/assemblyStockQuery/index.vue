<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch">
      <el-form-item label="编号" prop="packingMaterialAssemblyCode">
        <el-input
          v-model="queryParams.packingMaterialAssemblyCode"
          placeholder="请输入包材组件编号"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="名称" prop="packingMaterialAssemblyName" >
        <el-input v-model="queryParams.packingMaterialAssemblyName" placeholder="请输入包材组件名称" clearable
          @keyup.enter.native="handleQuery" />
      </el-form-item>
      <el-form-item label="客户NO" prop="customerCode">
        <el-input
          v-model="queryParams.customerCode"
          placeholder="请输入客户NO"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-table v-loading="loading" :data="assemblyList" @selection-change="handleSelectionChange">
      <el-table-column label="序号" align="center" type="index" />
      <el-table-column label="组件NO" align="center" prop="packingMaterialAssemblyCode"  width="200">

      </el-table-column>
      <el-table-column label="组件名称描述" align="center" prop="tbPackingAssembly.packingMaterialAssemblyName" width="500"/>
      <el-table-column label="客户NO" align="center" prop="customerCode" />
      <el-table-column label="企业外部" align="center" prop="outStockNum" />
      <el-table-column label="企业内部" align="center" prop="stockNum" />
      <el-table-column label="库存数量" align="center" prop="stcokNumTotal" />
    </el-table>

    <pagination v-show="total > 0" :total="total" :page.sync="queryParams.pageNum" :limit.sync="queryParams.pageSize"
      @pagination="getList" />


  </div>
</template>

<script>

import {listAssemblyQuery} from "@/api/system/vehicleCommonTube/history";
export default {
  name: "AssemblyStockQuery",
  data() {
    return {
      addFlag: false,
      showFlag: false,
      currentDataId: null,
      dateRange: [],
      // 遮罩层
      loading: true,
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      // 包材组件基础数据表格数据
      assemblyList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        dateRange: [],
        pageNum: 1,
        pageSize: 10,
        packingMaterialAssemblyCode: null,
        packingMaterialAssemblyName: null,
        packingUnitCode: null,
        packingUnitName: null,
        maxPackingNum: null,
        perQuantity: null,
        packingNum: null,
        packingQuantity: null,
        bottomNum: null,
        middleNum: null,
        topNum: null,
        status: null,
        companyId: null,
        customerCode:null,
      },
      // 表单参数
      form: {},
      // 表单校验
      rules: {

      }
    };
  },
  created() {
    this.getList();
  },
  methods: {
    /** 查询包材组件基础数据列表 */
    getList() {
      this.loading = true;
      listAssemblyQuery(this.addDateRange(this.queryParams, this.dateRange)).then(response => {
        this.assemblyList = response.rows;
        for(let i =0;i<response.rows.length;i++){
            let a=this.assemblyList[i].stockNum+0;
            let b=this.assemblyList[i].outStockNum+0;
            let c=response.rows[i].tbPackingAssembly.packingQuantity
            this.assemblyList[i].stcokNumTotal=(parseInt(a+0)+parseInt(b+0)) * parseInt(c+0) ;
            if( this.assemblyList[i].stcokNumTotal==0){
              this.assemblyList[i].stcokNumTotal="--";
            }
            this.assemblyList[i].stockNum=parseInt(a+0) * parseInt(c+0) ;
            if(this.assemblyList[i].stockNum==0){
              this.assemblyList[i].stockNum="--";
            }
            this.assemblyList[i].outStockNum=parseInt(b+0) * parseInt(c+0) ;
            if(this.assemblyList[i].outStockNum==0){
              this.assemblyList[i].outStockNum="--";
            }
        }
        this.total = response.total;
        this.loading = false;
      });
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
    },
    // 表单重置
    reset() {
      this.form = {
        id: null,
        packingMaterialAssemblyCode: null,
        packingMaterialAssemblyName: null,
        packingUnitCode: null,
        packingUnitName: null,
        maxPackingNum: null,
        perQuantity: null,
        packingNum: null,
        packingQuantity: null,
        bottomNum: null,
        middleNum: null,
        topNum: null,
        status: "0",
        createBy: null,
        createTime: null,
        updateBy: null,
        updateTime: null,
        remark: null,
        delFlag: null,
        versionFlag: null,
        companyId: null
      };
      this.resetForm("form");
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.pageNum = 1;
      this.getList();
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.dateRange = [];
      this.resetForm("queryForm");
      this.handleQuery();
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id)
      this.single = selection.length !== 1
      this.multiple = !selection.length
    },

  }
};
</script>
