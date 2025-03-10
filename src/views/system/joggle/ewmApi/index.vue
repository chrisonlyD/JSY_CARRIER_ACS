<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="单据号" prop="djh">
        <el-input
          v-model="queryParams.djh"
          placeholder="请输入单据号"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <!-- <el-form-item label="业务类型" prop="wttyp">
        <el-select
          v-model="queryParams.wttyp"
          placeholder="请选择业务类型"
          clearable
        >
          <el-option
            v-for="dict in dict.type.tb_ewm_trans_data_wttyp"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item> -->
      <el-form-item label="过账状态" prop="status">
        <el-select
          v-model="queryParams.status"
          placeholder="请选择过账状态"
          clearable
        >
          <el-option
            v-for="dict in dict.type.tb_ewm_trans_data_status"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="传入时间">
        <el-date-picker v-model="dateRange" style="width: 240px" value-format="yyyy-MM-dd" type="daterange"
          range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-success"
          size="mini"
          @click="submitForm"
          :disabled="multiple"
        >批量收货过账</el-button>
      </el-col>

      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="dataList" @selection-change="handleSelectionChange" :row-key="getrowkeys"  ref="table">
      <el-table-column type="selection" width="55" align="center"   :show-overflow-tooltip="true" :reserve-selection="true"/>
      <el-table-column label="序号" align="center" type="index" />
      <el-table-column label="酒企编号" align="center" prop="distilleryNo" />
      <el-table-column label="仓库号" align="center" prop="lgnum" />
      <el-table-column label="单据号" align="center" prop="djh" >
        <template slot-scope="scope">
          <a href="javascript:void(0);" @click="handleUpdate(scope.row)" style="font-style:italic;text-decoration:underline;">{{ scope.row.djh }}</a>
        </template>
      </el-table-column>
      <el-table-column label="供应商编号" align="center" prop="vendor" />
      <el-table-column label="外围系统用户名" align="center" prop="outsystemUser" />
      <!-- <el-table-column label="传入日期" align="center" prop="crdat" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.crdat, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column> -->
      <el-table-column label="业务类型" align="center" prop="wttyp" >
        <template slot-scope="scope">
          <dict-tag :options="dict.type.tb_ewm_trans_data_wttyp" :value="scope.row.wttyp"/>
        </template>
        </el-table-column>
      <el-table-column label="传入时间" align="center" prop="crdtm" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.crdtm) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="状态" align="center" prop="status" >
        <template slot-scope="scope">
          <dict-tag :options="dict.type.tb_ewm_trans_data_status" :value="scope.row.status"/>
        </template>
        </el-table-column>
      <el-table-column label="备注" align="center" prop="remark" />
    </el-table>

    <pagination
      v-show="total>0"
      :total="total"
      :page.sync="queryParams.pageNum"
      :limit.sync="queryParams.pageSize"
      @pagination="getList"
    />

    <!-- 回显EWM接口出入库同步表对话框 -->
    <el-dialog center :title="title" :visible.sync="open" width="55%" append-to-body align="center" :close-on-click-modal ="false" @close="cancel" @submit.native.prevent >
      <el-row>
        <el-col :span="24">
          <el-button type="primary" size="mini" @click="submitForm"  :disabled="multiple1">收货过账(单条)</el-button>
          <el-button type="primary" icon="el-icon-close" size="mini" @click="cancel">关闭</el-button>
          <el-divider style="margin: 0px;"></el-divider>
        </el-col>
      </el-row>

      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-row>
          <el-col :span="12">
            <el-form-item label="仓库号" prop="lgnum"  label-width="120px">
              <el-input v-model="form.lgnum" placeholder="仓库号" disabled  style="width:220px" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="单据号" prop="djh" label-width="120px">
              <el-input v-model="form.djh" placeholder="单据号" disabled style="width:220px"/>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="供应商编号" prop="vendor" label-width="120px">
              <el-input v-model="form.vendor" placeholder="供应商编号" disabled style="width:220px"/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="外围系统用户名" prop="outsystemUser" label-width="120px">
              <el-input v-model="form.outsystemUser" placeholder="外围系统用户名" disabled style="width:220px"/>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="业务类型" prop="wttyp" label-width="120px">
              <el-select v-model="form.wttyp" placeholder="业务类型"   disabled style="width:220px">
                <el-option v-for="dict in dict.type.tb_ewm_trans_data_wttyp" :key="dict.value" :label="dict.label"
                  :value="dict.value" ></el-option>
              </el-select>

            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="日期" prop="crdtm" label-width="120px">
              <el-input v-model="form.crdtm" placeholder="日期" disabled style="width:220px"/>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <el-form-item label="备注" prop="remark" label-width="120px">
              <el-input v-model="form.remark"  placeholder="请输入内容" disabled style="width:725px"/>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <el-row :gutter="10">
        <el-col :span="6">
          <el-table border :data="form.palletList"  height="300" >
            <el-table-column label="托盘数据" align="center"  >
              <el-table-column label="托盘NO" align="center" key="hu" prop="hu"
                :show-overflow-tooltip="true" />
              </el-table-column>

            </el-table>
        </el-col>
        <el-col :span="18">
      <el-table border :data="form.materialList"  height="300"  >
        <el-table-column label="包材数据" align="center"  >
          <el-table-column label="包材物料号" align="center" key="matnr1" prop="matnr1"
            :show-overflow-tooltip="true" />
          <el-table-column label="循环载具物料" align="center" key="matnr2" prop="matnr2"
            :show-overflow-tooltip="true" />
          <el-table-column label="数量" align="center" key="qty" prop="qty"
            :show-overflow-tooltip="true" />
            <el-table-column label="单位" align="center" key="unit" prop="unit" :show-overflow-tooltip="true" >
          </el-table-column>
          </el-table-column>
        </el-table>
          </el-col>
          </el-row>
    </el-dialog>

  </div>
</template>

<script>
import { listData, getData, stransfer, } from "@/api/system/ewmApi/ewmData";
import {getStatistics } from "@/api/system/webSocket";
export default {
  name: "EwmApi",
  dicts: ['tb_ewm_trans_data_status','tb_ewm_trans_data_wttyp'],
  data() {
    return {
      dateRange: [],
      // 遮罩层
      loading: true,
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      multiple1: true,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      // EWM接口出入库同步表表格数据
      dataList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        distilleryNo: null,
        lgnum: null,
        djh: null,
        wttyp: 1,
        status:null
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
    getrowkeys(row) {
    return row.id
},
    /** 查询EWM接口出入库同步表列表 */
    getList() {
      this.loading = true;
      listData(this.addDateRange(this.queryParams, this.dateRange)).then(response => {
        this.dataList = response.rows;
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
        distilleryNo: null,
        lgnum: null,
        djh: null,
        wttyp: null,
        vendor: null,
        outsystemUser: null,
        crdat: null,
        crdtm: null,
        status: "0",
        createBy: null,
        createTime: null,
        updateBy: null,
        updateTime: null,
        remark: null,
        delFlag: null,
        versionFlag: null,
        companyId: null,
        materialList:[],
        palletList:[]
      };
      this.resetForm("form");
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.pageNum = 1;
      this.getList();
      this.$nextTick(()=>{
        this.$refs.table.clearSelection(); //清除之前的选中状态
      })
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
      this.single = selection.length!==1
      this.multiple = !selection.length
      this.list=selection
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.multiple1=true;
      this.reset();
      const id = row.id;
      this.list=row;
      this.ids=[row.id];
      if(row.status==1||row.wttyp==2){
        this.multiple1=true;
      }else{
        this.multiple1=false;
      }
      getData(id).then(response => {
        this.form = response.data;
        this.form.materialList=response.data.tbEwmTransDataDetailMaterial;
        this.form.palletList=response.data.tbEwmTransDataDetailPallet;
        this.open = true;
        this.title = "今世缘载具数据详情";
      });
    },
    /** 提交按钮 */
    submitForm() {
      this.$modal.confirm('是否确认过账', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
          for(let a =0;a<this.list.length;a++){
          if(this.list[a].status==1){
            this.$modal.msgError("操作失败,选中的数据有已经过账的");
           return ;
          }else if(this.list[a].wttyp==2){
            this.$modal.msgError("操作失败,今世缘出货请前往到货管理过账");
           return ;
          }
      }

        this.queryParams.ids=this.ids+'';
        stransfer(this.queryParams).then(response => {
            this.$modal.msgSuccess("过账成功");
            this.open = false;
            this.getList();
            this.$nextTick(()=>{
            this.$refs.table.clearSelection(); //清除之前的选中状态
            getStatistics().then(response => {
		      	});
         })
          });
          }).catch(() => {
      });
    }
  }
};
</script>
