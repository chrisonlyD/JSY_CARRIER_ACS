<template>
    <div class="app-container">
      <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">


        <el-form-item label="单据类型" prop="billType" label-width="90px">
            <el-select v-model="queryParams.billType" placeholder="请选择单据类型" clearable filterable style="width: 120px">
            <el-option v-for="dict in dict.type.tb_business_vouchers" :key="dict.value" :label="dict.label"
              :value="dict.value"  @keyup.enter.native="handleQuery"/>
          </el-select>
        </el-form-item>

         <el-form-item label="单据编号" prop="codeAll">
          <el-input
            v-model="queryParams.codeAll"
            placeholder="请输入单据编号"
            clearable
            @keyup.enter.native="handleQuery"
          />
        </el-form-item>

        <el-form-item label="制单人" prop="createBy">
          <el-input
            v-model="queryParams.createBy"
            placeholder="请输入制单人"
            clearable
            @keyup.enter.native="handleQuery"
          />
        </el-form-item>

        <el-form-item label="时间">
          <el-date-picker
            v-model="dateRange"
            style="width: 240px"
            value-format="yyyy-MM-dd"
            type="daterange"
            range-separator="-"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
          ></el-date-picker>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
          <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
          <el-button type="primary" icon="el-icon-download" size="mini" @click="handleExport">导出</el-button>
        </el-form-item>
      </el-form>

      <el-table v-loading="loading" :data="historyList" @selection-change="handleSelectionChange">
        <el-table-column label="序号" align="center" type="index" />
        <el-table-column label="单据类型" align="center" prop="billType" >
        </el-table-column>
        <el-table-column label="单据编号" align="center" prop="codeAll" >
        <template slot-scope="scope">
          <a href="javascript:void(0);" @click="handleUpdate(scope.row)" style="font-style:italic;text-decoration:underline;">{{ scope.row.codeAll }}</a>
        </template>
        </el-table-column>
        <el-table-column label="创建日期" align="center" prop="createTime" />
        <el-table-column label="制单人" align="center" prop="createBy" />
        <!-- <el-table-column label="时间" align="center" prop="srcNum" width="130"/> -->
      </el-table>

      <pagination
        v-show="total>0"
        :total="total"
        :page.sync="queryParams.pageNum"
        :limit.sync="queryParams.pageSize"
        @pagination="getList"
      />

      <!-- 添加或修改物料移动记录管理对话框 -->
        <el-dialog center :title="title" :visible.sync="open"  width="60%" append-to-body align="center" :close-on-click-modal ="false" @close="cancel" @submit.native.prevent>
        <el-row>
          <el-col :span="24">
            <el-button  type="primary" icon="el-icon-printer" size="mini" key="1" disabled>打印</el-button>
            <el-button  type="primary" icon="el-icon-download" size="mini" key="2" disabled>数据导出</el-button>
            <el-button type="primary" icon="el-icon-close" size="mini" @click="cancel">关闭</el-button>
            <el-divider style="margin: 0px;"></el-divider>
          </el-col>
        </el-row>
        <el-form ref="form" :model="form" :rules="rules" label-width="80px">
          <el-row>
            <el-col :span="12">
              <el-form-item label="单据编号" prop="codeAll" label-width="120px">
                <el-input v-model="form.codeAll" placeholder="单据编号" style="width: 100%" disabled/>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="单据日期" prop="createTime" label-width="120px">
                <el-input v-model="form.createTime" placeholder="单据日期" style="width: 100%" disabled/>
              </el-form-item>
            </el-col>
          </el-row>

          <el-row>
            <el-col :span="12">
              <el-form-item label="公司编号" prop="customerCode" label-width="120px">
                <el-input v-model="form.customerCode" placeholder="公司编号" style="width: 100%" disabled/>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="公司名称" prop="customerName" label-width="120px">
                <el-input v-model="form.customerName" placeholder="公司名称" style="width: 100%" disabled/>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row>
            <el-col :span="24">
              <el-table border :data="form.saleList" v-loading="loadingTable" :key="tableKey"  height="300">
                <el-table-column label="序号" align="center" type="index" />
                <el-table-column label="单据编号" align="center" key="codeAll" prop="codeAll" :show-overflow-tooltip="true"  min-width="70px"/>
                <el-table-column label="日期" align="center" key="createTime" prop="createTime" :show-overflow-tooltip="true"  min-width="50px"/>
                <el-table-column label="包材商NO" align="center" key="customerCode" prop="customerCode" :show-overflow-tooltip="true" min-width="70px"/>
                <el-table-column label="包材商名称" align="center" key="customerName" prop="customerName" :show-overflow-tooltip="true"  min-width="40px"/>
                <el-table-column label="物料编码" align="center" key="materialCode" prop="materialCode" :show-overflow-tooltip="true"  min-width="40px"/>
                <el-table-column label="物料名称" align="center" key="materialName" prop="materialName" :show-overflow-tooltip="true" min-width="60px"/>
                <el-table-column label="数量" align="center" key="number" prop="number"  :show-overflow-tooltip="true" min-width="30px" />
                <el-table-column label="备注" align="center" key="remark" prop="remark"  :show-overflow-tooltip="true" min-width="80px" />
              </el-table>
              <pagination
        v-show="total1>0"
        :total="total1"
        :page.sync="queryParamsSaleList.pageNum"
        :limit.sync="queryParamsSaleList.pageSize"
        @pagination="gethist"
      />

            </el-col>
          </el-row>
        </el-form>
      </el-dialog>
    </div>
  </template>

  <script>
  import { listHistory, getHistory,getHistorySaleList, delHistory, addHistory, updateHistory } from "@/api/system/logistics/warehousing/history";
  import {getWarehouse11} from "@/api/system/warehouse";
  import {getListAll , getParticularsByCodeAll} from "@/api/system/logistics/report/businessDocument";
  export default {
    name: "BusinessVoucherDocumentCheck",
    dicts: ['tb_business_vouchers'],
    data() {
      return {
         // 库房数据
         kwList: [],
        //当前的History
        currentHistory: [],
        //修改界面，下面表格刷新key
        tableKey: 0,
        //修改界面，下面表格加载转圈
        loadingTable:true,
        // 日期范围
        dateRange: [],
        // 日期范围
        dateRange2: [],
        total1:0,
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
        // 物料移动记录管理表格数据
        historyList: [],
        // 弹出层标题
        title: "",
        // 是否显示弹出层
        open: false,
        // 查询参数
        queryParams: {
          pageNum: 1,
          pageSize: 10,
          billType: null,
          createBy: null,
          // 开始与结束日期的值
          dateRange: [],
          codeAll:null
        },
        queryParamsSaleList: {
           pageNum: 1,
           pageSize: 10,
           billType: null,
           codeAll: null,
           // 开始与结束日期的值
          dateRange2: [],
        },
        // 表单参数
        form: {
          // 新增弹框下面表格的数据
          saleList: [],
        },
        // 表单校验
        rules: {
        }
      };
    },
    created() {
      this.getList();
      this.getWarehouse();
    },
    methods: {
      /** 查询物料移动记录管理列表 */
      getList() {
        this.loading = true;
        getListAll(this.addDateRange(this.queryParams, this.dateRange)).then(response => {
          this.historyList = response.rows;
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
          operationCode: null,
          operationTable: null,
          materialCode: null,
          srcNum: null,
          operationNum: null,
          resultNum: null,
          operationType: null,
          operationLocation: null,
          operationDesc: null,
          status: "0",
          createBy: null,
          createTime: null,
          updateBy: null,
          updateTime: null,
          remark: null,
          delFlag: null,
          versionFlag: null,
          companyId: null,
          warehouseName:null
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
        this.resetForm("queryForm");
        this.dateRange = [];
        this.handleQuery();
      },
      // 多选框选中数据
      handleSelectionChange(selection) {
        this.ids = selection.map(item => item.id)
        this.single = selection.length!==1
        this.multiple = !selection.length
      },
      /** 新增按钮操作 */
      handleAdd() {
        this.reset();
        this.open = true;
        this.title = "添加物料移动记录管理";
      },
      /** 修改按钮操作 */
      handleUpdate(row) {
        this.reset();
        this.form.createTime = row.createTime;
        this.form.codeAll = row.codeAll;
        this.queryParamsSaleList.codeAll = row.codeAll;
        this.queryParamsSaleList.billType = row.billType;
        getParticularsByCodeAll(this.addDateRange(this.queryParamsSaleList, this.dateRange2)).then(response => {
            this.form.customerCode = response.rows[0].customerCode;
            this.form.customerName = response.rows[0].customerName;
          this.form.saleList = response.rows;
          this.total1 = response.total;
          this.open = true;
          this.title = "单据详细信息";
        });
        this.loadingTable = false;
      },
      gethist(){
        getHistorySaleList(this.addDateRange(this.queryParamsSaleList, this.dateRange2)).then(response => {
          this.form.saleList = response.rows;
          this.total1 = response.total;
          if (this.form.saleList !=null){
            for (let i = 0; i <this.form.saleList.length ; i++) {
              if (this.form.saleList[i].operationType ==1){
                this.form.saleList[i].operationType = "物料入库";
              }
              if (this.form.saleList[i].operationType ==2){
                this.form.saleList[i].operationType = "物料出库";
              }
              if (this.form.saleList[i].operationType ==3){
                this.form.saleList[i].operationType = "移动出库";
              }
              if (this.form.saleList[i].operationType ==4){
                this.form.saleList[i].operationType = "移动入库";
              }
            }
          }
          this.loadingTable = false;
        this.tableKey = Math.random();
        });
      },
      /** 提交按钮 */
      submitForm() {
        this.$refs["form"].validate(valid => {
          if (valid) {
            if (this.form.id != null) {
              updateHistory(this.form).then(response => {
                this.$modal.msgSuccess("修改成功");
                this.open = false;
                this.getList();
              });
            } else {
              addHistory(this.form).then(response => {
                this.$modal.msgSuccess("新增成功");
                this.open = false;
                this.getList();
              });
            }
          }
        });
      },
      /** 删除按钮操作 */
      handleDelete(row) {
        const ids = row.id || this.ids;
        this.$modal.confirm('是否确认删除？').then(function() {
          return delHistory(ids);
        }).then(() => {
          this.getList();
          this.$modal.msgSuccess("删除成功");
        }).catch(() => {});
      },
      /** 导出按钮操作 */
      handleExport() {
        this.download('/system/businessDocument/getListAllExcel', {
          ...this.queryParams
        }, `业务凭证单据_${new Date().getTime()}.xlsx`)
      },

      //仓库树
         getWarehouse() {
          getWarehouse11(this.queryParams).then(response => {
          this.kwList = this.handleTree(response.rows, "id");

        });
      },


    }
  };
  </script>
