<template>
    <div class="app-container">
      <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        </el-form-item>
      </el-form>
  
      <el-table v-loading="loading" :data="driverList" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" align="center" />
        <!-- <el-table-column label="" align="center" prop="id" /> -->
        <el-table-column label="物料编码" align="center" prop="materialCode"  min-width="150px" fixed="left"/>
        <el-table-column label="物料名称" align="center" prop="materialName"  min-width="200px" />
        <el-table-column label="载具编码" align="center" prop="vehicleCode" min-width="150px" />
        <el-table-column label="所在地" align="center" prop="customerName" min-width="150px"/>
        <el-table-column label="所在库位" align="center" prop="vehicleLocation" min-width="100px"/>
        <el-table-column label="创建人" align="center" prop="createBy" min-width="150px" />
        <el-table-column label="创建时间" align="center" prop="createTime" min-width="150px" />
      </el-table>
      
      <pagination
        v-show="total>0"
        :total="total"
        :page.sync="queryParams.pageNum"
        :limit.sync="queryParams.pageSize"
        @pagination="getList"
      />
  
    </div>
  </template>
  
  <script>
  import { stringCodeAlarm } from "@/api/system/vehicle";
  
  export default {
    name: "Driver",
    data() {
      return {
        // 遮罩层
        loading: false,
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
        // 月台司机表格数据
        driverList: [],
        // 弹出层标题
        title: "",
        // 是否显示弹出层
        open: false,
        // 查询参数
        queryParams: {
        },
        // 表单参数
        form: {},
              // 表单校验
        rules: {
        }
      };
    },
    created() {
    //   this.getList();
    },
    methods: {
      getList() {
        this.loading = true;
        stringCodeAlarm().then(response => {
          this.driverList = response.rows;
          this.total = response.total;
          this.loading = false;
        });
      },

        /** 搜索按钮操作 */
    handleQuery() {
        this.queryParams.pageNum = 1;
        this.getList();
    },
    }
  };
  </script>
  