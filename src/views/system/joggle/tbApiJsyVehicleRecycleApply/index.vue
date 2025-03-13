<template>
  <div class="app-container">
    <!-- 查询条件 -->
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" label-width="80px">
      <el-form-item label="物料code">
        <el-input v-model="queryParams.materialCode" placeholder="请输入物料code" clearable />
      </el-form-item>
      <el-form-item label="酒厂名称">
        <el-input v-model="queryParams.wineryName" placeholder="请输入酒厂名称" clearable />
      </el-form-item>
      <el-form-item label="来源系统">
        <el-input v-model="queryParams.sourceSystem" placeholder="请输入来源系统" clearable />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" @click="handleQuery">查询</el-button>
        <el-button icon="el-icon-refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <!-- 数据列表 -->
    <el-table :data="recycleList" v-loading="loading" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" />
      <el-table-column label="序号" align="center" type="index" width="50" />
      <el-table-column label="申请单编码" prop="recycleApplyCode" :show-overflow-tooltip="true" align="center">
        <template slot-scope="scope">
          <a href="javascript:void(0)" @click="handleView(scope.row)" style="text-decoration:underline;">
            {{ scope.row.recycleApplyCode }}
          </a>
        </template>
      </el-table-column>
      <el-table-column label="物料code" prop="materialCode" :show-overflow-tooltip="true" align="center"/>
      <el-table-column label="物料总数量" prop="materialQty" :show-overflow-tooltip="true" align="center"/>
      <el-table-column label="酒厂code" prop="wineryCode" :show-overflow-tooltip="true" align="center"/>
      <el-table-column label="酒厂名称" prop="wineryName" :show-overflow-tooltip="true" align="center"/>
      <el-table-column label="来源系统" prop="sourceSystem" :show-overflow-tooltip="true" align="center"/>
<!--      <el-table-column label="操作" align="center" width="120">-->
<!--        <template slot-scope="scope">-->
<!--          <el-button type="text" icon="el-icon-view" @click="handleView(scope.row)">查看</el-button>-->
<!--        </template>-->
<!--      </el-table-column>-->
    </el-table>

    <!-- 分页 -->
    <pagination
      v-show="total > 0"
      :total="total"
      :page.sync="queryParams.pageNum"
      :limit.sync="queryParams.pageSize"
      @pagination="getList"
    />

    <!-- 查看对话框 -->
    <el-dialog :title="dialogTitle" :visible.sync="open" width="60%" append-to-body :close-on-click-modal="false">
      <el-form :model="form" ref="form" label-width="120px">

        <el-row>
          <el-col :span="12">
            <el-form-item label="申请单编码">
              <el-input v-model="form.recycleApplyCode" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="12">
          <el-form-item label="接收时间" prop="createTime">
            <el-date-picker v-model="form.createTime" type="datetime" disabled style="width: 100%"/>
          </el-form-item>
        </el-col>
        </el-row>

        <el-row>
          <el-col :span="12">
            <el-form-item label="物料code">
              <el-input v-model="form.materialCode" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="物料总数量">
              <el-input v-model="form.materialQty" disabled />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="12">
            <el-form-item label="酒厂CODE">
              <el-input v-model="form.wineryCode" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="酒厂名称">
              <el-input v-model="form.wineryName" disabled />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="12">
            <el-form-item label="来源系统">
              <el-input v-model="form.sourceSystem" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="12" >
            <el-form-item label="备注">
              <el-input v-model="form.remark" type="textarea" placeholder="无备注" disabled  />
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 新增：托盘号查询条件 -->
<!--        <el-row>-->
<!--          <el-col :span="24">-->
<!--            <el-form-item label="托盘号" label-width="120px">-->
<!--              <el-input-->
<!--                v-model="detailQuery.vehicleCode"-->
<!--                placeholder="请输入托盘号"-->
<!--                clearable-->
<!--                style="width: 200px; margin-right: 10px;"-->
<!--              />-->
<!--              <el-button-->
<!--                type="primary"-->
<!--                icon="el-icon-search"-->
<!--                @click="handleDetailQuery"-->
<!--              >查询</el-button>-->
<!--              <el-button-->
<!--                icon="el-icon-refresh"-->
<!--                @click="resetDetailQuery"-->
<!--              >重置</el-button>-->
<!--            </el-form-item>-->
<!--          </el-col>-->
<!--        </el-row>-->

        <el-row>
          <el-col :span="24">
            <el-table border :data="form.tbApiJsyVehicleRecycleApplyDetails" v-loading="loading" :key="tableKey"  height="300">
              <el-table-column label="序号" align="center" type="index" width="50" />
              <el-table-column label="物料code" prop="materialCode" :show-overflow-tooltip="true" align="center"/>
              <el-table-column label="托盘号" prop="vehicleCode" :show-overflow-tooltip="true" align="center"/>
<!--              开始时间-->
              <el-table-column label="开始时间" prop="startTime" :show-overflow-tooltip="true" align="center"/>
<!--              结束时间-->
              <el-table-column label="结束时间" prop="endTime" :show-overflow-tooltip="true" align="center"/>
            </el-table>
            <!-- 子表格分页 -->
            <pagination
              v-show="detailTotal > 0"
              :total="detailTotal"
              :page.sync="detailQuery.pageNum"
              :limit.sync="detailQuery.pageSize"
              @pagination="getDetailList"
            />
          </el-col>
        </el-row>
      </el-form>
    </el-dialog>
  </div>
</template>

<script>
import { listRecycleApplies, getRecycleApply,getRecycleApplyDetails } from "@/api/system/tbApiJsyVehicleRecycleApply";

export default {
  name: "VehicleRecycleApply",
  data() {
    return {
      loading: false,
      total: 0,
      recycleList: [],
      detailLoading: false,
      detailTotal: 0,
      detailQuery: {
        pageNum: 1,
        pageSize: 10,
        vehicleCode: null, // 托盘号查询条件
        recycleApplyId: null // 关联主表ID
      },
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        materialCode: null,
        wineryName: null,
        sourceSystem: null,
      },
      form: {
        tbApiJsyVehicleRecycleApplyDetails: [],
      },
      open: false,
      dialogTitle: "",
    };
  },
  methods: {
    // 获取列表数据
    getList() {
      this.loading = true;
      listRecycleApplies(this.queryParams).then(response => {
        this.recycleList = response.rows;
        this.total = response.total;
        this.loading = false;
      });
    },
    // 查询获取托盘号
    handleQueryVehicle() {
      this.queryParams1.pageNum = 1;
      this.getList1();
      this.$nextTick(()=>{
        //清除之前的选中状态
        this.$refs.table.clearSelection();
      })
    },
    // 查询
    handleQuery() {
      this.queryParams.pageNum = 1;
      this.getList();
    },
    // 重置查询条件
    resetQuery() {
      this.queryParams = {
        pageNum: 1,
        pageSize: 10,
        materialCode: null,
        wineryName: null,
        sourceSystem: null,
      };
      this.getList();
    },
    resetDetailQuery() {
      this.detailQuery.vehicleCode = null;
      this.handleDetailQuery();
    },
    // 查看详情时加载子表格数据
    handleView(row) {
      const id = row.id;
      getRecycleApply(id).then(response => {
        this.form = response.data;
        this.open = true;
        this.dialogTitle = "查看载具回收申请单";

        // 初始化子表格查询参数
        this.detailQuery.recycleApplyId = id;
        this.getDetailList();
      });
    },

    // 获取子表格数据
    getDetailList() {
      this.detailLoading = true;
      // 假设存在接口 getRecycleApplyDetails 用于分页查询子表数据
      getRecycleApplyDetails(this.detailQuery).then(response => {
        this.form.detailList = response.data.detailList;
        this.detailTotal = response.data.total;
        this.detailLoading = false;
      }).catch(() => {
        this.detailLoading = false;
      });
    },

    // 子表格查询
    handleDetailQuery() {
      this.detailQuery.pageNum = 1;
      this.getDetailList();
    },
  },
  created() {
    this.getList();
  },
};
</script>

<style scoped>
.app-container {
  padding: 20px;
}
</style>
